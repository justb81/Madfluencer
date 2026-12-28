<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Plattformmodell (Multi-Format-Feature-Matrix)

Stand: 28.12.2026 · Issue #28 · Werte sind Startwerte zum Balancing, keine Marktdaten. Alle Plattformnamen sind fiktiv; reale Marken, Logos und Layouts werden nicht nachgebildet.

Die maschinenlesbare Konfiguration liegt in [`src/lib/config/platforms.json`](../src/lib/config/platforms.json) (`version: "1.0.0"`, Stand `asOf: "2026-12"`).

## Format-Multiplikatoren

`—` bedeutet: Format wird nicht unterstützt (`0` in `platforms.json`). Der Multiplikator geht als `Formatfaktor(p, Format(i))` in die Reichweitenformel ein ([`GDD.md`](GDD.md) §6.2).

| Plattform | Kurzvideo        | Langform         | Livestream       | Text/Stories/Community |
| --------- | ---------------- | ---------------- | ---------------- | ---------------------- |
| ClipRush  | 1,5 (Kernformat) | 0,6              | 0,8              | 0,7                    |
| DeepView  | 0,7              | 1,4 (Kernformat) | 0,9              | 0,5                    |
| LiveNest  | 0,6              | 0,7              | 1,5 (Kernformat) | 1,0                    |
| Posegram  | —                | —                | —                | 1,3 (Kernformat)       |

Posegram unterstützt zusätzlich Bild-Posts und Kurz-Stories mit je 1,0.

## Profile

| Plattform | USP                                               | Algorithmus                                                      | Zielgruppe & Aktivität                   | Werbeumfeld |
| --------- | ------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------- | ----------- |
| ClipRush  | Schneller Viral-Aufstieg, niedrige Einstiegshürde | Engagement-Geschwindigkeit, hohe Streuung, schneller Verfall     | 13–24, viele kurze Sessions              | mittel      |
| DeepView  | Auffindbarkeit über Suche, langlebige Inhalte     | Wiedergabezeit und Suchrelevanz, langsamer Aufbau, lange Wirkung | 25–44, gezielte Suche                    | hoch        |
| LiveNest  | Echtzeit-Bindung, direkte Fan-Zahlungen           | Gleichzeitige Zuschauer und Chat-Aktivität, nur während Sendung  | 16–34, Gaming und Talk, abendliche Peaks | niedrig     |
| Posegram  | Inszenierung, Ästhetik, Markenkooperationen       | Follower-Graph und Interaktionsdichte, stabil, wenig viral       | 25–54, Informations- und Kaufinteresse   | hoch        |

## Monetarisierungs- und Freischaltschwellen (Stand `2026-12`)

Alle Schwellenwerte liegen ausschließlich versioniert in `src/lib/config/platforms.json` und werden nicht im Simulationskern hartcodiert (`docs/architecture.md` §4, §11).

| Plattform | Stufe (`id`) | Schwellenwerte / Voraussetzungen                                                                                                    |
| --------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| ClipRush  | `live`       | 1.000 Follower, Mindestalter 18                                                                                                     |
| ClipRush  | `fund`       | 10.000 Follower, 100.000 Aufrufe in 30 Tagen, Mindestalter 18, Originalvideo ≥ 60 Sek., Auszahlung ab 1.000 qualifizierten Aufrufen |
| DeepView  | `live`       | 50 Abos, verifizierter Kanal, keine Live-Sperre in 90 Tagen, erste Freischaltung bis 24 Std.                                        |
| DeepView  | `basic`      | 500 Abos, 3 Uploads in 90 Tagen, 3.000 Std. Wiedergabezeit oder 3 Mio. Kurzvideo-Aufrufe in 90 Tagen                                |
| DeepView  | `full`       | 1.000 Abos, 4.000 Std. Wiedergabezeit oder 10 Mio. Kurzvideo-Aufrufe in 90 Tagen                                                    |
| LiveNest  | `affiliate`  | 25 Follower, 4 Std. an 4 verschiedenen Tagen in 30 Tagen, Ø 3 gleichzeitige Zuschauer, Zwei-Faktor-Pflicht                          |
| Posegram  | `creator`    | 500 Follower                                                                                                                        |
| Posegram  | `collab`     | 5.000 Follower (schaltet `collabMarketplace` frei)                                                                                  |
| Posegram  | `exclusive`  | Einladung/Status (schaltet `exclusiveBrandDeals` frei)                                                                              |

## MVP-Umfang (`0.1`)

- **Spielbar (`enabled: true`):** **ClipRush** und **DeepView** (stärkster Gegensatz: schnell/viral gegen nachhaltig/suchgetrieben). Live-Streaming ist im MVP über beide Plattformen als Sekundärformat nutzbar (`0,8` bzw. `0,9`).
- **Später (`enabled: false`):** **LiveNest** ab `0.2`, danach **Posegram**. Beide sind bereits vollständig in `src/lib/config/platforms.json` angelegt.

## Abgleich mit Konfiguration und Reichweitenmodell

- **Konfiguration (Issue #8):** `src/lib/config/platforms.json` und `src/lib/config/balancing.json` enthalten jeweils `version` und `asOf` (`2026-12`). Schema-Validierung und typisierte Exports liegen in `src/lib/config/schema.ts` bzw. `src/lib/config/index.ts`.
- **Reichweitenformel (Issue #10):** Der Formatfaktor `formats[format]` geht als eigener Faktor in `R(i, c, p)` ein ([`GDD.md`](GDD.md) §6.2). Ein Wert von `0` schließt das Format auf dieser Plattform aus.

## Namensprüfung

- [x] Namensprüfung für ClipRush, DeepView, LiveNest und Posegram durch den Maintainer grob durchgeführt (Dezember 2026). Eine amtliche Recherche in DPMA/EUIPO/TMview ist damit nicht ersetzt, wurde aber als ausreichend bewertet.
