<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Madfluencer

> Vom Schlafzimmerstudio in den Konzern-Tower: eine satirische Creator-zu-Medienmogul-Simulation als offlinefähige PWA, mit viel Hommage an das Kult-Spiel Mad TV.

**Status:** Konzeptphase. Es gibt noch keinen spielbaren Prototyp. Das Game Design Document liegt unter [`docs/GDD.md`](docs/GDD.md), die technische Grundlage unter [`docs/architecture.md`](docs/architecture.md).

## Die Idee

Du startest als namenloser Creator mit Smartphone und Ringlicht, gehst zum ersten Mal live und kämpfst um die ersten Zuschauer. Mit wachsender Reichweite ziehst du in ein WG-Haus voller Influencer, kooperierst, reagierst auf Konkurrenten und verliebst dich. Aus dem Haus wird ein Netzwerk, aus dem Netzwerk ein Sender und aus dem Sender ein Medienkonzern.

Das Spielprinzip lehnt sich an Mad TV an (Sendeplan, Werbung, Nachrichten, Konkurrenz, Hochhaus), übersetzt es aber in die heutige Plattformökonomie. Plattformen, Figuren und Sendungen sind frei erfunden.

## Spielphasen

| Phase               | Inhalt                                                  |
| ------------------- | ------------------------------------------------------- |
| 0 Garage            | Erste Videos und Live-Streams, 0 bis ca. 1.000 Follower |
| 1 Monetarisierung   | Partnerprogramme, Mitgliedschaften, erste Einnahmen     |
| 2 Marken und Regeln | Brand-Deals, Werbekennzeichnung, Plattformabhängigkeit  |
| 3 Haus und Netzwerk | WG-Haus, Bewohner, Kooperationen, Reactions, Romanze    |
| 4 Sender            | Sendeplan, Werbeblöcke, Quoten, Rundfunkmeilenstein     |
| 5 Mogul             | Übernahmen, Exklusivverträge, Sabotage                  |

Der erste spielbare Umfang (MVP) umfasst die Phasen 0 bis 2. Details stehen im Game Design Document.

## Merkmale

- **Offline-first PWA:** installierbar, ohne Server und ohne Konto spielbar.
- **Themen über Tags und Zielgruppen-Cluster** statt grober Genres.
- **Reale Hürden als Meilensteine:** Monetarisierungsschwellen, Werbekennzeichnung, Rundfunkregulierung. Die Werte liegen als Konfiguration vor, weil Plattformen sie ändern.
- **Deterministischer Simulationskern** mit Seed-Zufall, damit Balancing automatisiert testbar ist.
- **Offene Inhaltspakete** (JSON) für Formate, Cluster, Bewohner und Ereignisse.

## Technik

- **[SvelteKit](https://svelte.dev/docs/kit)** + **[Svelte 5](https://svelte.dev/docs/svelte)** (Runes erzwungen)
- **[Tailwind CSS 4](https://tailwindcss.com)** mit semantischen Design-Tokens
- **[adapter-static](https://svelte.dev/docs/kit/adapter-static)**: rein clientseitige, vorgerenderte Seite
- **TypeScript**, **Vitest** (Unit-Tests mit Coverage-Gate), **Playwright** (E2E), **ESLint** + **Prettier**, **commitlint** + **Husky**
- CI/CD mit CodeQL, Abhängigkeits-Audit, Lizenz-Allowlist, SBOM, release-please und Deployment auf GitHub Pages

Das Projekt basiert auf dem eigenen Repository [`pwa_template`](https://github.com/justb81/pwa_template).

## Schnellstart

```bash
corepack enable   # nutzt die in package.json festgelegte pnpm-Version
pnpm install      # Abhängigkeiten und Git-Hooks installieren
pnpm dev          # Dev-Server (http://localhost:5173)
pnpm build        # statische Seite in build/
pnpm preview      # Produktions-Build lokal ansehen
```

Voraussetzung: Node 22+ und pnpm 10+; `.nvmrc` legt die in CI genutzte Version fest.

## Befehle

| Aufgabe               | Befehl                                         |
| --------------------- | ---------------------------------------------- |
| Dev-Server            | `pnpm dev`                                     |
| Produktions-Build     | `pnpm build`                                   |
| Build-Vorschau        | `pnpm preview`                                 |
| Typprüfung            | `pnpm typecheck`                               |
| Unit-Tests            | `pnpm test` / `pnpm test:watch`                |
| Unit-Tests + Coverage | `pnpm test:coverage`                           |
| E2E-Tests             | `pnpm test:e2e` (baut zuerst, dann Playwright) |
| Lint                  | `pnpm lint` (`pnpm lint:fix` schreibt)         |
| Format                | `pnpm format` (`pnpm format:check` prüft)      |
| SPDX-Header           | `pnpm headers:check`                           |
| Doku-Verweise         | `pnpm docs:check`                              |
| Abhängigkeitslizenzen | `pnpm licenses:check`                          |
| Abhängigkeits-Audit   | `pnpm audit`                                   |

Unit-Tests laufen im Vitest-Projekt `server` (Node) und treffen `src/**/*.{test,spec}.{js,ts}`. Jeder Test muss mindestens eine Assertion enthalten. Für reine Logik unter `src/lib/core/**`, `src/lib/config/**`, `src/lib/content/**` und `src/lib/utils/**` gilt eine Coverage-Schwelle von 90 %. Browserabhängiges Verhalten deckt Playwright in `e2e/` ab.

## Projektstruktur

```
src/
  app.html                  # HTML-Gerüst: Manifest, theme-color, Viewport
  service-worker.ts         # Cache-first-Offline-Precache + Update-Handshake
  routes/
    +layout.svelte          # SW-Registrierung, Update-Banner, globale Toasts
    +page.svelte            # Platzhalter-Startseite
    layout.css              # Tailwind + semantische Design-Tokens
  lib/
    config/                 # Plattformschwellen, Phase-0-Balancing & Schema-Validierung
    content/                # Modulpunkt für deklarative JSON-Inhaltspakete
    core/                   # Modulpunkt für den UI-/DOM-freien Simulationskern
    state/                  # Svelte-5-Runes-Singletons
    ui/                     # Bildschirme und Komponenten (aktuell Toast.svelte)
e2e/                        # Playwright-Specs (Smoke + PWA)
scripts/                    # abhängigkeitsfreie CI-Gates
docs/                       # GDD, Plattformmatrix und arc42-Architektur
static/                     # Manifest, Platzhalter-Icons, robots.txt
.github/                    # CI, CodeQL, Security, Release, Pages-Deploy
```

Simulationslogik (`core/`) und Inhaltspakete (`content/`) befinden sich im Aufbau. Siehe [`docs/architecture.md`](docs/architecture.md) §5.

## Entwicklungsregeln

- **Conventional Commits** mit kleingeschriebenem Betreff (`feat: add weekly planner`). release-please erzeugt daraus Version und Changelog.
- **SPDX-Header** in jeder eigenen Datei; `pnpm headers:check` prüft sie in CI.
- **Architekturverweise** werden als `docs/architecture.md §N` zitiert und von `pnpm docs:check` verifiziert.
- Es gibt **keine `svelte.config.js`**; die SvelteKit-Konfiguration steht in `vite.config.ts`.
- **Runes** sind erzwungen: `$state`, `$derived`, `$props`; globaler Zustand liegt als Singleton in `.svelte.ts`-Dateien.
- Relative Importe nutzen explizite `.js`-Endungen; für `src/lib` gilt der Alias `$lib`.
- Nichts, was das DOM berührt, darf beim Prerender auf Modulebene laufen.

Weitere Hinweise zu Hooks, CI, Branch-Protection und Lieferketten-Hygiene stehen in [`CONTRIBUTING.md`](CONTRIBUTING.md) und [`CLAUDE.md`](CLAUDE.md).

## Hommage und Rechtliches

Madfluencer ist eine eigenständige Hommage an Mad TV. Namen, Figuren, Texte und Grafiken des Originals werden nicht verwendet. Alle Plattformen, Marken und Personen im Spiel sind fiktiv. Reale Regeln (Werbekennzeichnung, Rundfunkzulassung, Urheberrecht) erscheinen als Spielvereinfachung und sind keine Rechtsberatung.

## Mitwirken

Siehe [`CONTRIBUTING.md`](CONTRIBUTING.md) und [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Jeder Pull Request braucht eine Maintainer-Freigabe, siehe [`CODEOWNERS`](CODEOWNERS).

## Sicherheit

Schwachstellen bitte nicht öffentlich melden, sondern wie in [`SECURITY.md`](SECURITY.md) beschrieben.

## Lizenz

Apache-2.0, siehe [`LICENSE`](./LICENSE) und [`NOTICE`](./NOTICE). Die Lizenzierung von Grafiken, Musik und Inhaltspaketen wird getrennt ausgewiesen.
