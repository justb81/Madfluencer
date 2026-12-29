<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Architecture

Die zentrale Quelle für die Architektur von Madfluencer, gegliedert nach den zwölf [arc42](https://arc42.org/)-Kapiteln. Neue Architekturinhalte gehören in das passende Kapitel statt ans Ende. Verweise aus Code und Doku lauten `docs/architecture.md §N`; `pnpm docs:check` verifiziert sie.

Das Spielkonzept steht im Game Design Document ([`GDD.md`](GDD.md)). Dieses Dokument beschreibt, wie es technisch umgesetzt wird. Der aktuelle Stand umfasst den PWA-Rahmen, die Modulstruktur (`core/`, `content/`, `config/`, `ui/`) sowie die validierte Plattform- und Phase-0-Balancing-Konfiguration; Simulationslogik und Inhaltspakete sind als geplant gekennzeichnet.

## 1. Introduction and Goals

Madfluencer ist eine satirische Creator-zu-Medienmogul-Simulation als rein clientseitige, offlinefähige Progressive Web App (SvelteKit, Svelte 5, Tailwind 4). Der Spieler steigt vom Ein-Personen-Kanal über ein WG-Haus und einen Sender zum Medienkonzern auf und plant dabei Inhalte (hybrid: in Phase 0–1 tageweise, ab Phase 2 wöchentlich), Werbung und Beziehungen.

### 1.1 Quality goals

- Installierbar und offline spielbar, ohne Server und ohne Konto.
- Reproduzierbare Simulation: gleicher Seed und gleiche Eingaben ergeben gleiche Ergebnisse.
- Erklärbare Ergebnisse: Die Auswertung nennt die Haupteinflussfaktoren.
- Offene, modbare Inhalte, getrennt vom Code.
- Jede Änderung muss alle Gates aus §10 bestehen, sonst wird sie nicht gemerged.

### 1.2 Stakeholders

Der Maintainer (siehe `CODEOWNERS`), Spielerinnen und Spieler, Mitwirkende an Code und Inhaltspaketen.

## 2. Constraints

- **Kein Backend.** `adapter-static` erzeugt eine vorgerenderte Seite, die im Browser hydriert und vollständig clientseitig läuft.
- **Keine Drittanbieter zur Laufzeit.** Keine Analytics, kein CDN, keine externen Aufrufe der laufenden Seite. Es gibt keine Anbindung an echte Plattform-APIs; alle Plattformen sind simuliert und fiktiv.
- **Permissive Lizenzen.** Produktionsabhängigkeiten brauchen eine OSI-konforme permissive Lizenz; `pnpm licenses:check` erzwingt die Allowlist in `scripts/check-licenses.mjs`.
- **Apache-2.0 mit SPDX-Headern pro Datei.** Siehe §8.4.
- **Eigenständige Hommage.** Keine Namen, Figuren, Texte oder Assets des Originals Mad TV; keine realen Marken oder Personen im Spiel.

## 3. Context and Scope

Die App wird als statische Dateien über HTTPS ausgeliefert und läuft im Browser des Spielers. Es gibt kein externes System. Schnittstellen sind die Browser-Plattform-APIs (Service Worker, Web-App-Manifest, lokaler Speicher) und der Hosting-Ursprung, der den Build ausliefert. Inhaltspakete und Spielstände werden lokal importiert und exportiert.

## 4. Solution Strategy

Clientseitiges Rendering mit vorgerenderter Hülle, handgeschriebener Service Worker für den Offline-Betrieb und App-weiter Zustand als Svelte-5-Runes-Singletons. Die geplante Simulation ist ein deterministischer, UI-freier TypeScript-Kern; Inhalte liegen als validierte JSON-Pakete getrennt vom Code, Plattformschwellen als versionierte Konfiguration. Entscheidungen, die spätere Arbeit einschränken, stehen in §9.

## 5. Building Block View

### 5.1 App shell

`src/app.html`, `src/routes/+layout.svelte`, `src/routes/+layout.ts`, `src/routes/+page.svelte`, `src/routes/layout.css`. `+layout.ts` setzt `ssr = false` und `prerender = true`. `+layout.svelte` registriert den Service Worker in Produktion (und entfernt einen veralteten Worker in dev), zeigt das Update-Banner und hängt den globalen Toast-Host ein. `layout.css` enthält den Tailwind-Import und die semantischen Design-Tokens.

### 5.2 PWA infrastructure

`src/service-worker.ts` precached den App-Shell cache-first. `src/lib/state/update.svelte.ts` erkennt einen wartenden Worker und steuert das Reload-Banner; `state/toast.svelte.ts` ist das Benachrichtigungs-Singleton (dargestellt durch `src/lib/ui/Toast.svelte`); `state/windowChrome.svelte.ts` verfolgt den Window-Controls-Overlay-Zustand.

### 5.3 Pure logic

Frameworkfreie Logik liegt in reinen `.ts`-Dateien unter `src/lib/core/`, `src/lib/config/`, `src/lib/content/` und (bei Bedarf für modulübergreifende Helfer) `src/lib/utils/`. Diese Bäume unterliegen der harten Coverage-Schwelle aus §10.

### 5.4 Simulation modules

Die Zielstruktur unter `src/lib/` ist angelegt:

- `src/lib/core/` — deterministischer, UI- und DOM-freier Simulationskern (Zeit, Wirtschaft, Reichweitenmodell, Phase-0-Tageszyklus in `phase0.ts`, Ereignistypen). ESLint blockiert dort Imports von Svelte, SvelteKit-Laufzeitmodulen, `ui/`, `state/` sowie Browser-/DOM-APIs.
- `src/lib/content/` — deklarative JSON-Inhaltspakete (`packs.json`) mit Schema-Validierung (`schema.ts`).
- `src/lib/config/` — versionierte Plattformschwellen (`platforms.json`), Phase-0-Balancing (`balancing.json`), Typen und Laufzeit-Validierung (`schema.ts`, `index.ts`, `schema.spec.ts`) mit Stand-Datum.
- `src/lib/utils/` — modulübergreifende reine Helfer (`i18n.ts` mit deutschen Textschlüsseln und Interpolation).
- `src/lib/ui/` — Bildschirme und UI-Komponenten (`Toast.svelte`, `DashboardView.svelte`, `PlannerView.svelte`, `ActionsView.svelte`, `ReportView.svelte`, `ElevatorView.svelte`).

Die fachliche Beschreibung steht im GDD, Kapitel 6 und 9.

## 6. Runtime View

Erster Besuch: Die vorgerenderte Hülle lädt und hydriert, der Service Worker installiert und precached. Wiederkehrender Besuch: Die Hülle kommt aus dem Cache, die App startet also offline. Ein neu installierter Worker bleibt bewusst im Zustand „waiting“ und ruft `skipWaiting()` nicht selbst auf; die offene Seite läuft auf der geladenen Version weiter, bis der Spieler das Update-Banner bestätigt. Das Banner sendet `SKIP_WAITING` und lädt neu.

Geplante Spielschleife: Wochenrückblick, Ereignisse, Planung, Haus, Verträge, Simulation der Woche, Auswertung (GDD, Kapitel 4).

## 7. Deployment View

Ein pnpm-basierter Build erzeugt ein statisches Verzeichnis `build/`. `.github/workflows/deploy.yml` wird vom Release-Workflow aufgerufen, baut mit gesetztem `BASE_PATH` für den GitHub-Pages-Unterpfad und veröffentlicht das Artefakt. Jeder statische Host funktioniert ebenso.

## 8. Cross-cutting Concepts

### 8.1 State

App-weiter Zustand liegt in `src/lib/state/*.svelte.ts` als einfache Klassen, die als Singletons exportiert werden und `$state`-Runes nutzen. Alles, was Browser-APIs berührt, ist abgesichert und bleibt beim Prerender und in nicht unterstützenden Umgebungen inaktiv. `src/lib/state/game.svelte.ts` bildet als dünnes Runes-Singleton die Brücke zwischen `src/lib/core/phase0.ts` und der Phase-0-UI. Spielzustand wird von der Simulation getrennt gehalten und künftig lokal gespeichert, mit Export und Import als Datei.

### 8.2 Offline and caching

Der Service Worker precached Build-Ausgabe und statische Assets cache-first. Er ist der einzige Ort, an dem Caching-Politik formuliert wird.

### 8.3 Supply-chain hygiene

Eine neu veröffentlichte Abhängigkeitsversion darf erst übernommen werden, wenn sie mindestens sieben Tage alt ist. Das wird doppelt erzwungen: `cooldown` in `.github/dependabot.yml` für Update-PRs und `minimumReleaseAge` in `pnpm-workspace.yaml` bei der Installation, auch bei `pnpm install --frozen-lockfile`, das jeden Eintrag der Lockdatei erneut prüft.

### 8.4 Licensing

Apache-2.0. Jede eigene Datei beginnt mit einer SPDX-Copyright-Zeile gefolgt von der Lizenzkennung, in der Kommentarsyntax ihrer Sprache; `pnpm headers:check` prüft das, `--fix` ergänzt fehlende Header. Vendorte, generierte und kommentarlose Dateien sind in `scripts/check-spdx-headers.mjs` mit jeweils einer Begründung ausgenommen. Grafiken, Musik und Inhaltspakete werden getrennt mit Herkunft und Lizenz ausgewiesen (z. B. CC-BY-4.0 / CC0).

## 9. Architecture Decisions

- **Client-only statt SSR.** Kein Server, den man betreiben oder absichern müsste; der Preis ist kein serverseitiges HTML für Crawler und keine Daten zur Anfragezeit.
- **Opt-in-Service-Worker-Updates.** Ein stillschweigend ausgetauschter Worker kann die App mitten in einer Interaktion ersetzen; Waiting-Worker plus Banner (§6) tauscht einen zusätzlichen Klick gegen diese Garantie.
- **Runes-Singletons statt Stores.** Runes sind die zukunftsweisende Svelte-5-API und halten Zustandsklassen schlicht und testbar.
- **Deterministischer Simulationskern.** Seed-basierter Zufall macht Balancing und Regressionstests reproduzierbar.
- **Deklarative Inhaltspakete.** Zunächst nur JSON-Daten, keine ausführbaren Mod-Skripte; das hält Import, Kompatibilität und Sicherheit überschaubar.
- **Simulierte, fiktive Multi-Format-Plattformen.** Keine echten APIs, keine Marken; jede Plattform unterstützt mehrere Formate und unterscheidet sich über USP, Algorithmus, Zielgruppen-Cluster und Regeln. Reale Schwellen stehen als Konfiguration mit Stand-Datum.
- **Deutsch zuerst mit vorbereiteter i18n-Struktur.** Alle Spiel- und UI-Texte nutzen von Anfang an Textschlüssel; Englisch folgt ab Version 1.0 (GDD, Kapitel 16.1).
- **Hybrid-Rundenstruktur.** Phase 0–1 werden tageweise gespielt (einfacher Einstieg), ab Phase 2 greift der wöchentliche Planer (GDD, Kapitel 4.1).
- **SPDX-Header statt REUSE.** Volle REUSE-Konformität bräuchte eine `REUSE.toml`, die Urheberschaft über JSON- und Binärdateien behauptet, von denen manche generiert oder vendort sind. Diesen Anspruch erhebt das Projekt nicht. Begründung am Anfang von `scripts/check-spdx-headers.mjs`.
- **pnpm statt npm.** npm kennt kein Gegenstück zu `minimumReleaseAge` bei der Installation (§8.3).

## 10. Quality Requirements

Jede Änderung besteht lokal und in CI: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test:coverage` (mit ≥ 90 %-Coverage-Schwelle für `src/lib/core/**`, `src/lib/config/**`, `src/lib/content/**` und `src/lib/utils/**`), `pnpm build` und die Playwright-E2E-Suite. Unabhängig davon laufen `pnpm headers:check` und `pnpm docs:check` ohne das `paths-ignore` der CI-Pipeline bei **jeder** Änderung. CodeQL, `pnpm audit`, die Lizenz-Allowlist und eine SBOM laufen bei Abhängigkeitsänderungen und wöchentlich.

Für die Simulation gilt zusätzlich: Headless-Läufe mit festen Seeds prüfen, dass keine Einzelstrategie dominiert.

## 11. Risks and Technical Debt

- Die PWA-Icons in `static/` sind Platzhalter und müssen vor einem Release ersetzt werden.
- `src/lib/core/` und `src/lib/content/` enthalten den ersten Phase-0-Kern sowie erste Pakete und werden schrittweise erweitert.
- Reale Plattformschwellen ändern sich; die Konfiguration muss ihr Stand-Datum tragen und gepflegt werden.
- Der Umfang des Spiels ist groß; der MVP beschränkt sich auf die Phasen 0 bis 2.
- Clientseitig gibt es keinen Ort für Geheimnisse; alles, was ausgeliefert wird, ist öffentlich.

## 12. Glossary

| Term         | Meaning                                                                                        |
| ------------ | ---------------------------------------------------------------------------------------------- |
| App shell    | Das vorgerenderte HTML/CSS/JS-Gerüst, das für den Offline-Start gecacht wird.                  |
| BASE_PATH    | Build-Zeit-Unterpfad, den der Deploy-Workflow für GitHub-Pages-Projektseiten setzt.            |
| Cluster      | Zielgruppen-Segment mit Interessen, Größe, Loyalität und Werbetoleranz (GDD, Kapitel 6.1).     |
| Cooldown     | Mindestalter einer veröffentlichten Abhängigkeitsversion vor der Übernahme (§8.3).             |
| Inhaltspaket | Versioniertes JSON-Paket mit Formaten, Clustern, Bewohnern und Ereignissen.                    |
| SPDX         | Maschinenlesbare Lizenz-/Copyright-Metadaten im Dateikopf (§8.4).                              |
| WCO          | Window Controls Overlay: installierter Desktop-Modus, der die App in die Titelleiste zeichnet. |
