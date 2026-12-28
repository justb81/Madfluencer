<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Plattformmodell (Multi-Format-Feature-Matrix)

Stand: 28.12.2026 · Issue #28 · Werte sind Startwerte zum Balancing, keine Marktdaten. Alle Plattformnamen sind fiktiv; reale Marken, Logos und Layouts werden nicht nachgebildet.

Die maschinenlesbare Konfiguration liegt in `src/lib/config/platforms.json` (Stand `2026-12`).

## Format-Multiplikatoren

`—` bedeutet: Format wird nicht unterstützt. Der Multiplikator geht als Faktor in die Reichweitenformel ein (GDD §6.2).

| Plattform | Kurzvideo        | Langform         | Livestream       | Text/Stories/Community |
| --------- | ---------------- | ---------------- | ---------------- | ---------------------- |
| ClipRush  | 1,5 (Kernformat) | 0,6              | 0,8              | 0,7                    |
| DeepView  | 0,7              | 1,4 (Kernformat) | 0,9              | 0,5                    |
| LiveNest  | 0,6              | 0,7              | 1,5 (Kernformat) | 1,0                    |
| Posegram  | —                | —                | —                | 1,3 (Kernformat)       |

Posegram unterstützt zusätzlich Bild-Posts und Kurz-Stories mit je 1,0.

## Profile

| Plattform | USP                                                       | Algorithmus                                                      | Zielgruppe                                  | Werbeumfeld |
| --------- | --------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------- | ----------- |
| ClipRush  | Schneller Viral-Aufstieg, niedrige Einstiegshürde         | Engagement-Geschwindigkeit, hohe Streuung, schneller Verfall     | 13–24, viele kurze Sessions                 | mittel      |
| DeepView  | Auffindbarkeit über Suche, langlebige Inhalte             | Wiedergabezeit und Suchrelevanz, langsamer Aufbau, lange Wirkung | 25–44, gezielte Suche                       | hoch        |
| LiveNest  | Echtzeit-Bindung, direkte Fan-Zahlungen                   | Gleichzeitige Zuschauer und Chat-Aktivität, nur während Sendung  | 16–34, Gaming und Talk, abendliche Peaks    | niedrig     |
| Posegram  | Inszenierung, Ästhetik, Markenkooperationen               | Follower-Graph und Interaktionsdichte, stabil, wenig viral       | 25–54, Informations- und Kaufinteresse      | hoch        |

## MVP-Umfang (0.1)

- Spielbar: ClipRush und DeepView (stärkster Gegensatz: schnell gegen nachhaltig).
- Ab 0.2: LiveNest, danach Posegram. Die Konfiguration führt beide mit `enabled: false`.

## Namensprüfung

- [x] Namensprüfung für ClipRush, DeepView, LiveNest und Posegram durch den Maintainer grob durchgeführt (Dezember 2026). Eine amtliche Recherche in DPMA/EUIPO/TMview ist damit nicht ersetzt, wurde aber als ausreichend bewertet.
