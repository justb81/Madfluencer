<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Madfluencer – Game Design Document

Version 0.2 (Entwurf) · Stand: 28.12.2026 · Titel: Madfluencer (Untertitel offen)

## 1. Überblick

### 1.1 Pitch

Du startest als namenloser Creator mit einem Smartphone und einem Ringlicht. Du streamst vor drei Zuschauern, verbesserst deine Videos und ziehst in ein großes WG-Haus voller Influencer. Dort kooperierst du, reagierst auf Konkurrenten, verliebst dich und streitest dich. Aus dem Haus wird ein Netzwerk, aus dem Netzwerk ein Sender und aus dem Sender ein Medienkonzern. Du führst ihn durch die absurde Gegenwart der Plattformökonomie.

### 1.2 Kernidee

Moderne Interpretation des Mad-TV-Spielprinzips (Programmplanung, Werbung, Nachrichten, Konkurrenz, Hochhaus) mit viel Hommage, aber eigenständigen Inhalten. Der Aufstieg vom Einzel-Creator zum Mogul ist selbst die Dramaturgie.

### 1.3 Eckdaten

- Genre: Wirtschafts-/Management-Simulation mit Story-Elementen, rundenbasiert (Tages- und Wochenzyklus).
- Plattform: PWA (Android Chrome, Desktop-Browser), offlinefähig. Optional später Android-Wrapper (TWA/Capacitor).
- Sprache: Deutsch zuerst, i18n-Struktur (Textschlüssel) von Anfang an vorgesehen; Englisch ab Version 1.0.
- Lizenz: Quellcode Open Source unter **Apache-2.0**. Grafik, Musik und Inhaltspakete getrennt mit eigener, ausgewiesener Lizenz (z. B. CC-BY-4.0 / CC0).
- Spieldauer: Kampagne mit 3 Akten, ein Durchlauf der MVP-Version 60–90 Minuten (Planungsannahme).
- Zielgruppe: Spieler von Tycoon-/Management-Spielen, Fans der Mad-TV-Ära, Menschen, die Creator-Kultur satirisch erleben wollen. Alter 16+ (Satire, Beziehungsdrama).
- Monetarisierung: keine Pflicht. Optional freiwillige Unterstützung (Spenden), keine Werbung, keine Zeitbarrieren.

### 1.4 Alleinstellungsmerkmale

1. Aufstiegsbogen vom Ein-Personen-Kanal bis zum linearen Sender in einem Spiel.
2. Realitätsnahe Hürden als Meilensteine: Monetarisierungsschwellen, Werbekennzeichnung, Plattformabhängigkeit, Rundfunkregulierung.
3. Themen über Tags und Zielgruppen-Cluster statt grober Genres.
4. WG-Haus als Hochhaus-Ersatz mit Bewohnern, Kooperationen, Reactions und Romanze.
5. Offen und modbar: Inhaltspakete als JSON, öffentlicher Code, offlinefähig.

## 2. Designsäulen

- Hommage statt Kopie: Struktur, Tonfall und Spielgefühl des Originals, aber eigene Namen, Figuren und Assets.
- Realistisch und überzeichnet: reale Mechanismen (Schwellen, Regeln, Dynamiken) mit satirischem Dreh.
- Erklärbare Simulation: Spieler sehen nach jedem Sendeabend, warum etwas funktioniert hat oder nicht.
- Kurze Zyklen: ein Spielwochenschritt dauert Minuten, nicht Stunden.
- Menschen vor Zahlen: Bewohner mit Persönlichkeit und Konflikten tragen die Geschichte.
- Offen und modbar: Daten getrennt von Code.

## 3. Marktanalyse und Abgrenzung

### 3.1 Vergleichsprojekte (Stand der Recherche Dezember 2026)

| Titel                   | Abgedeckt                             | Lücke gegenüber Madfluencer                                |
| ----------------------- | ------------------------------------- | ---------------------------------------------------------- |
| TVTower                 | Mad-TV-Nachbau (BlitzMax/Lua), GitHub | Desktop, Nachbau, Lizenz schränkt kommerzielle Nutzung ein |
| ModTV                   | Aktualisierung des Original-Mad-TV    | Benötigt das Original, Windows                             |
| Mad TV Online           | Browser-Nachbau                       | 1:1-Nachbau, kein Open-Source-Nachweis                     |
| Fernseh Tycoon          | Browser-Senderspiel                   | Kein Creator-Aufstieg, kein GitHub-Nachweis                |
| Mad Television Tycoon   | Moderner Sender-Tycoon (Steam, 2026)  | Kein Creator-/Haus-Konzept, kommerziell                    |
| Youtubers Life          | Einzelner Creator, Kanalmanagement    | Kein Aufstieg zum Sender, kommerziell                      |
| Influencer Simulator 25 | Clicker/Idle-Mechaniken               | Wenig Planung und Story                                    |
| Viral Creator Tycoon    | Videoproduktion in Phasen, Personal   | Kein Sender-/Hausfokus                                     |
| TubeStar                | Open Source (MIT), YouTube-Simulator  | Desktop (WPF), alt, kleiner Umfang                         |
| TV Studio Story         | Android, Sendungsproduktion           | Kommerziell, kein Creator-Aufstieg                         |

Ein quelloffenes Android-/Web-Spiel mit dem Bogen Creator → Haus → Sender → Mogul wurde nicht gefunden. Die Recherche war nicht erschöpfend (kleine itch.io-Prototypen können fehlen).

### 3.2 Marktkontext

Schätzungen der Creator Economy für 2026 liegen je nach Definition bei etwa 216–314 Mrd. US-Dollar, Gigapay nennt eine Gesamtspanne von 235 bis über 600 Mrd. Das belegt die Themenrelevanz, nicht die Nachfrage nach diesem Spiel. Creator-getriebenes Fernsehen ist 2026 ein beobachteter Branchentrend. Eine belastbare Umsatzprognose ist nicht möglich.

### 3.3 Positionierung

Kompakter, satirischer, offlinefähiger Sender-/Creator-Manager als PWA mit offenen Inhaltspaketen. Erfolgskriterium ist nicht Umsatz, sondern: Macht es Spaß, nach der Auswertung sofort die nächste Woche besser planen zu wollen?

## 4. Spielablauf

### 4.1 Zeitstruktur

- Ein Spieltag hat 4 Zeitfenster: Morgen, Tag, Abend, Nacht.
- **Hybrid-Rundenstruktur:** In den Phasen 0 und 1 wird zum Einstieg **tageweise** geplant (4 Slots pro Runde). Ab Phase 2 wechselt das Spiel in den **wöchentlichen Planer** (7 Tage vorausplanen; danach läuft die Simulation Tag für Tag mit Eingriffsmöglichkeiten bei Ereignissen).
- Ein Durchlauf der Planungs-/Simulationsschleife dauert etwa 3–5 Minuten.

### 4.2 Zentrale Spielschleife

1. Wochenrückblick: Ergebnis der letzten Woche mit Erklärung der Ursachen.
2. Ereignisse und Nachrichten der Woche (Trends, Skandale, Plattformänderungen).
3. Planung: Inhalte entwickeln, Slots belegen (Video, Live, Kooperation, Reaction, Pause).
4. Haus: Bewohner einsetzen, Konflikte lösen, Beziehungen pflegen.
5. Verträge und Werbung wählen.
6. Simulation der Woche mit Live-Ereignissen.
7. Auswertung (Reichweite, Einnahmen, Vertrauen, Energie, Hausstimmung).

### 4.3 Ressourcen

| Ressource             | Bedeutung                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------- |
| Geld                  | Einnahmen aus Plattformen, Deals, Shop; Ausgaben für Equipment, Miete, Gehälter, Produktion |
| Energie               | Begrenzt Aktionen pro Woche; Dauerstress führt zu Burnout                                   |
| Reichweite            | Follower/Abos je Plattform und Zielgruppen-Cluster                                          |
| Vertrauen             | Glaubwürdigkeit beim Publikum; sinkt durch Schleichwerbung, Skandale                        |
| Ruf (Marken)          | Zuverlässigkeit gegenüber Werbekunden                                                       |
| Hausstimmung          | Zufriedenheit und Zusammenhalt der Bewohner                                                 |
| Trendwissen           | Wird durch Beobachtung gewonnen; verbessert Trendtreffer                                    |
| Aufmerksamkeit (Zeit) | Wochenbudget an Slots                                                                       |

## 5. Spielphasen (Akte)

Alle Schwellenwerte sind als Konfigurationsdaten in einer Datei zu führen (siehe 9.3), weil sich reale Plattformregeln ändern. Plattformen werden im Spiel fiktiv benannt.

### 5.1 Phase 0 – Garage (0 bis ca. 1.000 Follower)

Ziel: Grundverständnis, erste Reaktionen, erste Entscheidung für eine Nische.

- Realitätsbezug: Die große Mehrheit der Accounts hat weniger als 10.000 Follower (Instagram 82 %, TikTok 72 %, YouTube 65 % laut Creator-Economy-Report 2026 des Influencer Marketing Factory). 0–3 Zuschauer sind der Normalfall.
- Aktionen: Kurzvideo, Langvideo, erster Live-Stream, **Kommentare und Likes in anderen Streams beobachten**, Trend beobachten, Equipment verbessern.
- Live-Gehen ist im MVP `0.1` über **ClipRush** und **DeepView** als Sekundärformat möglich; **LiveNest** als dedizierte Live-Plattform folgt ab `0.2`. Hürden nach fiktiver Plattform (konfiguriert in `src/lib/config/platforms.json`, Stand `2026-12`, siehe [`platforms.md`](platforms.md)):
  - **ClipRush** (MVP): Live ab 18 Jahren und 1.000 Followern; Geschenke ebenfalls ab 18.
  - **DeepView** (MVP): mobiles Live ab 50 Abonnenten, verifizierter Kanal, keine Live-Sperre in 90 Tagen; erste Freischaltung bis 24 Stunden.
  - **LiveNest** (ab `0.2`): Live ohne Mindestfollower; Affiliate: 25 Follower, 4 Stunden an 4 verschiedenen Tagen, durchschnittlich 3 gleichzeitige Zuschauer in 30 Tagen; Zwei-Faktor-Pflicht.
- Spielfigur ist erwachsen (z. B. Quereinsteiger, Studienabbrecher), damit Altersgrenzen stimmig sind.
- Dauer im Spiel: 10–15 Minuten. Frust ist Humor, kein Dauerzustand.
- Abschluss: Erster stabiler Wochenrhythmus und eine gewählte Nische. Einladung ins Haus als Aufstiegsmoment.

#### Engagement & Followerwachstum

Das Spiel bietet zwei Wege, um an Follower zu gelangen:

1. **Inhalt creation**: Eigene Videos produzieren generiert stetig Follower, aber in geringerem Maße, wenn man nicht mit anderen Creators interagiert. Basis-Follower-Growth beträgt ca. 20 Follower pro 4 Spielwochen bei reinem Content.

2. **Engagement (Kommentare/Likes)**: Durch aktives Interagieren mit anderen Creators' Content (in der eigenen Nische) kann der Follower-Gain pro Woche um den Faktor 2,5 vervielfacht werden. Engagement kostet 12 Energie pro Aktion und ist maximal 3-mal täglich möglich. Wer sowohl Content erstellt als auch engagiert, wächst ca. 5-mal schneller am Follower-Ziel.

- **Ohne Engagement**: ca. 13 Wochen bis zur Nischen-Freischaltung (1.000 Follower)
- **Mit regelmäßigem Engagement** (3x/Woche): ca. 5 Wochen bis zur Nischen-Freischaltung
- Engagement erhöht nicht direkt die Reichweite, sondern wirkt als Hebel für den Algorithmus, um die eigenen Inhalte sichtbarer zu machen.

Motivation-Tipp: Bei unter 50 Followern: „Interagiere mit Creators in deiner Nische, um schneller Follower zu gewinnen.“

### 5.2 Phase 1 – Monetarisierung (ca. 1.000 bis 10.000 Follower)

- Meilensteine mit realen Größenordnungen (konfiguriert in `src/lib/config/platforms.json`, Stand `2026-12`, siehe [`platforms.md`](platforms.md)):
  - **DeepView** Stufe 1 (`basic`): 500 Abonnenten, 3 Uploads in 90 Tagen, 3.000 Stunden Wiedergabezeit oder 3 Mio. Kurzvideo-Aufrufe in 90 Tagen → Mitgliedschaften und Fan-Funding.
  - **DeepView** Stufe 2 (`full`): 1.000 Abonnenten und 4.000 Stunden oder 10 Mio. Kurzvideo-Aufrufe in 90 Tagen → Werbeeinnahmen.
  - **ClipRush** Fonds (`fund`): 18+, 10.000 Follower, 100.000 Aufrufe in 30 Tagen, Originalvideos von mindestens einer Minute; ein Video verdient erst ab 1.000 qualifizierten Aufrufen. Alte Hits zählen nicht für das 30-Tage-Fenster.
- Gewerbeanmeldung als Spielereignis (Bürokratie-Humor).
- Entscheidung: Welche Plattform zuerst monetarisieren?
- Erste Brand-Anfragen. Mechanik: Geld gegen Glaubwürdigkeit.

### 5.3 Phase 2 – Marken und Regeln (ca. 10.000 bis 100.000 Follower)

- Agenturen, Affiliate-Verkauf, Shop-Funktionen.
- Werbekennzeichnung als Regelsystem: Werbung muss klar erkennbar sein. Saubere Kennzeichnung (weniger Wirkung, kein Risiko) gegen Schleichwerbung (mehr Wirkung, Abmahn- und Vertrauensrisiko).
- Zweite Währung Glaubwürdigkeit; Plattformregeländerungen als Zufallsereignisse.
- Das WG-Haus ist bereits aktiv (Einzug erfolgt am Ende von Phase 0 als Aufzug-/Menü-Navigation; der volle Ausbau folgt in Phase 3 / Version 0.2).

### 5.4 Phase 3 – Haus und Netzwerk (Creator-Firma)

- Das Haus wird zum Kern. 8–12 Bewohner mit Themenprofilen.
- Kooperationen, Reactions, Haus-Formate, Einnahmenverteilung.
- Einstellung von Cutter, Manager, Agent.
- Plattformabhängigkeit: Reichweiteneinbrüche durch Algorithmuswechsel, Regeländerungen.
- Hochhaus-Etagen werden freigeschaltet: Studio, Schnitt, Werbebüro, Recht.

### 5.5 Phase 4 – Sender (Streaming und lineares Programm)

- Wochenraster der Creator wird zum Sendeplan. Hier greift das Mad-TV-Prinzip: Cluster × Uhrzeit × Format, Werbeblöcke, Quoten, Konkurrenz.
- Regulierungsmeilenstein: Ein Programm mit festem Sendeplan und redaktioneller Gestaltung kann rundfunkähnlich sein. Eine Zulassungspflicht entfällt im Spiel, wenn im Sechs-Monats-Schnitt weniger als 20.000 gleichzeitige Nutzer erreicht werden oder die Meinungsbildung kaum betroffen ist. Spielentscheidung: Lizenz beantragen, Auflagen erfüllen oder bewusst klein bleiben. Ohne Lizenz drohen Bußgelder (Spielwert frei wählbar).
- Eigenproduktionen (Datingshow im Haus, Quizformate, Serien) und Lizenzeinkauf.
- Creator-TV-Trend: Plattformpartner bieten Inkubatoren für Langformate an (Spielereignis).

### 5.6 Phase 5 – Mogul

- Übernahmen, Exklusivverträge, eigene Plattform, Sabotage und Spionage als Hommage.
- Gegenspieler: Plattformen mit wechselnden Regeln, Rivalen-Netzwerke, Regulierung.
- Ende: Kampagnenziele (z. B. Konzernwert, Marktanteil, Haus-Vermächtnis) und mehrere Epiloge.

### 5.7 Zeitplanung (Planungsannahmen)

| Phase               | Dauer im Spiel | Version          |
| ------------------- | -------------- | ---------------- |
| 0 Garage            | 10–15 Min.     | MVP              |
| 1 Monetarisierung   | 20–30 Min.     | MVP              |
| 2 Marken und Regeln | ca. 30 Min.    | MVP (abgespeckt) |
| 3 Haus und Netzwerk | 30–45 Min.     | 0.2              |
| 4 Sender            | 45–60 Min.     | 0.3              |
| 5 Mogul             | offen          | 1.0              |

## 6. Spielsysteme

### 6.1 Themen-, Tag- und Cluster-System

Plattform-Feeds sortieren nach Interessen, nicht nach TV-Genres. Konsequent bei einer Nische zu bleiben schärft das Matching, breite Inhalte erzeugen schwache Affinität bei vielen. Das Spiel bildet das mit Tags und Clustern ab.

Inhalts-Tags je Achse:

| Achse        | Beispiele                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------- |
| Thema        | True Crime, Retro-Gaming, Meal Prep, Heimwerken, Bürokratie, Brettspiele, Fantasy-Literatur |
| Format       | Reaction, Tutorial, Challenge, Podcast, Livestream, Essay, Kurzclip                         |
| Ton          | gemütlich, sarkastisch, investigativ, chaotisch, wissenschaftlich                           |
| Tiefe        | Einsteiger, Fortgeschrittene, Hardcore                                                      |
| Aktualität   | Evergreen, Trend, Tagesereignis                                                             |
| Sensibilität | werbefreundlich, polarisierend, grenzwertig                                                 |

Zielgruppen-Cluster (MVP: 8, Ziel: 20–40):

- Interessen-Tags mit Gewichten.
- Größe (Anzahl Zuschauer).
- Zahlungs- und Werbekundenrelevanz.
- Loyalität gegenüber Nischen-Creatorn.
- Toleranz für Themenwechsel und Werbung.
- Aktivitätsprofil nach Tageszeit (Wann ist wer online?).

MVP-Umfang: etwa 15 Themen-Tags, 5 Formate, 4 Töne, 8 Cluster.

### 6.2 Reichweitenmodell (Kernformel, vereinfacht)

Für jeden Cluster c, jeden Inhalt i und jede Plattform p:

- fit(i,c) = gewichtete Übereinstimmung der Tags von i mit dem Interessenprofil von c (0..1).
- Erwartete Reichweite R(i,c,p) = Basisreichweite(Kanal,p) × Größe(c) × fit(i,c) × Formatfaktor(p,Format(i)) × Trend(i) × Slot(c,Zeit) × Qualität(i) × Sättigung(i) × Zufall(Seed).
- **Formatfaktor(p,Format(i))** stammt aus der Feature-Matrix in `src/lib/config/platforms.json` (siehe [`platforms.md`](platforms.md)). Ein Wert von `0` bedeutet, dass die Plattform dieses Format nicht unterstützt.
- Qualität hängt von Fähigkeiten, Equipment, Energie und Produktionszeit ab.
- Sättigung steigt bei Wiederholung desselben Formats/Themas; Nischentreue erhöht fit-Schärfe und senkt Streuverlust (Spezialisierungsbonus), Themenwechsel kostet temporär.
- Zufall ist seed-basiert, damit Läufe reproduzierbar testbar sind.
- Jede Auswertung zeigt die drei stärksten Einflussfaktoren in Klartext.

### 6.3 Live-Streaming

- Vorbereitung: Plattform, Thema, Dauer, Uhrzeit. Equipment (Mikrofon, Licht, Internet) setzt eine Mindestqualität.
- Ablauf in 5–10 Ereignisschritten: Chat-Fragen, Trolle, Raids, Moderation, Geschenke, Technikpannen. Zuschauerverlauf als Kurve.
- Nachbereitung: Follower, Clips, Einnahmen, Energieverlust.
- Rolling-Fenster (30 Tage) für Schwellen belohnt Regelmäßigkeit.
- Multistreaming verteilt Aufmerksamkeit und senkt Chatqualität.
- Echtzeit-Aspekt: Kein Echtzeit-Zwang; Entscheidungen sind rundenbasiert.

### 6.4 Reactions

- Eine Reaction nutzt Inhalte eines Bewohners, Rivalen oder fiktiven Dritten.
- Wert = Eigenanteil (Kommentar, Kritik, Schnitt, Transformation). Reines Abspielen hat hohes Risiko (Content-Claim, Abmahnung, Vertrauensverlust).
- Effekt: Erreicht das Publikum des Originals (Cluster-Brücke). Der Original-Creator kann profitieren oder Schaden nehmen.
- Regel dient als Spielmechanik, ist keine Rechtsberatung. Die rechtliche Lage unterscheidet sich zwischen Ländern.

### 6.5 Kooperationen

- Zwei oder mehr Bewohner erstellen gemeinsam ein Format. Wirkung hängt von der Clustersüberlappung ab.
- Chance: neue Zielgruppen. Risiko: Nischenverwässerung, Streit über Einnahmen und Credits.
- Kooperationen können Beziehungen verbessern oder verschlechtern.

### 6.6 Werbung und Verträge

- Werbekunden haben Zielcluster, Mindestreichweite, Dauer, Marken-Sicherheitsanforderungen und Kennzeichnungsregeln.
- Schleichwerbung: höhere Conversion, Risiko von Abmahnung und Vertrauensverlust.
- Vertragsstrafen, Exklusivität, Verlängerungen.
- Affiliate/Shop als dritte Einnahmequelle (Provision statt Fixhonorar).

### 6.7 Plattformen (fiktiv)

Reale Plattformen trennen Formate nicht strikt. Deshalb werden Plattformen als **Multi-Format-Feature-Matrix** modelliert: Jede fiktive Plattform unterstützt mehrere Formate und unterscheidet sich durch **USP**, **Algorithmus-Schwerpunkte**, **Format-Multiplikatoren**, **primäre Zielgruppen-Cluster**, **Monetarisierungsregeln** und **Werbeumfeld**. Jede Plattform besitzt konfigurierbare Algorithmus-Parameter, die sich per Ereignis ändern (Gewinner und Verlierer).

Die vier festgelegten Plattformen (vollständige Matrix, Profile und Schwellen siehe [`platforms.md`](platforms.md) sowie `src/lib/config/platforms.json`):

- **ClipRush** (MVP `0.1`, aktiv): Kernformat Kurzvideo (`1,5`), schneller Viral-Aufstieg, hoher Verfall.
- **DeepView** (MVP `0.1`, aktiv): Kernformat Langform (`1,4`), Suchrelevanz, lange Wirkung, hohes Werbeumfeld.
- **LiveNest** (ab `0.2`, `enabled: false`): Kernformat Livestream (`1,5`), Echtzeit-Bindung, direkte Fan-Zahlungen.
- **Posegram** (nach LiveNest, `enabled: false`): Kernformat Text/Community (`1,3`) plus Bild und Story (`1,0`); kein Kurzvideo, Langform oder Live.

### 6.8 Haus und Bewohner

- Das WG-Haus ersetzt das Hochhaus: Etagen, Zimmer, Gemeinschaftsräume, Studio, Küche, Dachterrasse, Keller.
- Jeder Bewohner hat: 2–3 Kernthemen, Ton, Stammcluster, Fähigkeiten, Persönlichkeitsmerkmale, Bedürfnisse (Ruhe, Aufmerksamkeit, Geld, Anerkennung), Zimmerausstattung passend zum Thema.
- Konfliktquellen: Einnahmenverteilung, Studio-Zeiten, Lärm, Beziehungen, Credits, Schäden am Haus. Reale Content-Häuser sind oft an solchen Konflikten zerbrochen.
- Haus-Regeln als Entscheidung: Einnahmenmodell (Gleichteilung, Leistung, Miete), Hausordnung.
- Das Hochhaus-Menü bleibt als Aufzug-Navigation (Hommage). Etagen werden pro Phase freigeschaltet.
- **Umsetzung nach Version:** Einzug bereits am Ende von Phase 0 im MVP (`0.1`) als barrierefreie, mobile-first **Aufzug-/Menü-Navigation** mit kleiner Basis-Besetzung. Der Vollausbau (8–12 Bewohner, alle Etagen, Personal, tiefe Kooperationen/Reactions) erfolgt in Version `0.2` (Phase 3); eine optionale Pixelgrafik-Querschnittsansicht ab `0.2`/`1.0`.

### 6.9 Romanze und Beziehungen

Beziehungsstufen: Kennenlernen → Flirt und Gerüchte → Paar → Krise → Trennung (oder dauerhafte Bindung).

- Zentrale Entscheidung: privat halten, teilweise teilen oder voll monetarisieren.
- Publikumswirkung über Cluster: Manche lieben Paare (Shipping), parasoziale Fans reagieren mit Abwanderung.
- Beziehung als Format: Paarinhalte, gemeinsames Kanalformat. Eine Trennung verursacht Aufmerksamkeitsspitze, aber langfristig Format- und Einnahmenverlust (Szenario: Paarkanal mit Mitgliedschaften, Löschung von Inhalten).
- Echtzeit-Dokumentation kann Echtheit beeinträchtigen; Dates ohne Einverständnis als Content sind ein Konflikt- und Vertrauensereignis.
- Vielfalt: offene Besetzung; keine explizite Darstellung.
- Umsetzung als Ink-Ereignisketten mit Bedingungen (Nähe, Zeit, Konkurrenz, Kooperationen).
- MVP (`0.1`): eine erste kleine Romanze mit drei Stufen (passend zum frühen Einzug Ende Phase 0). Voller Ausbau (alle fünf Stufen, Ink-Ereignisketten, weitere Bewohner-Beziehungen) in Version `0.2`.

### 6.10 Ereignissystem

- Ereignisse aus Datenpaketen mit Bedingungen, Gewichten, Wahlmöglichkeiten und Folgen (Ketten möglich).
- Typen: Trend, Plattformänderung, Skandal, Hausstreit, Beziehung, Wirtschaft, Regulierung, Zufall/Technik.
- Eigene fiktive Nachrichtenwelt statt echter Tagesmeldungen (altert weniger).
- Kontroverse darf nicht automatisch optimal sein: Polarisierung bringt kurzfristig Reichweite, langfristig Vertrauens- und Werbekundenverlust.

### 6.11 Konkurrenz

- Rivalisierende Creator und Netzwerke mit Persönlichkeit und Strategie (regelbasierte KI, deterministisch).
- Interaktionen: Abwerben, Reactions gegen dich, Gerüchte, Sabotage (Phase 5).

### 6.12 Regulierung und Recht (als Spielmechanik)

- Gewerbeanmeldung, Werbekennzeichnung, Jugendschutz, Rundfunkzulassung, Urheberrecht (Reactions).
- Jede Regel besitzt einen erklärenden Infotext, der klar als Spielvereinfachung markiert ist.

### 6.13 Progression und Fähigkeiten

Fähigkeiten: Schnitt, Moderation, Recherche, Humor, Technik, Verhandlung, Führung. Fähigkeiten steigen durch Nutzung. Meta-Progression zwischen Durchläufen: freischaltbare Startszenarien, Bewohnerpakete, Haus-Varianten.

## 7. Hommage-Katalog

| Element im Original             | Umsetzung in Madfluencer                                          |
| ------------------------------- | ----------------------------------------------------------------- |
| Hochhaus mit Aufzug und Etagen  | WG-Haus mit Aufzug, Etagen freischaltbar                          |
| Sendeplan und Genre/Zeit-Matrix | Cluster × Format × Uhrzeit                                        |
| Werbeverträge mit Mindestquoten | Brand-Deals mit Reichweiten- und Kennzeichnungsregeln             |
| Nachrichten mit Skandalen       | Nachrichtenfeed mit fiktiven Plattform- und Promi-Ereignissen     |
| Rivalen und Sabotage            | Rivalen-Netzwerke, Gerüchte, Abwerbung                            |
| Skurrile Charaktere             | Bewohner und Running-Gag-Figur (Plattform-Partnermanagerin o. Ä.) |
| Pixelästhetik der 90er          | Eigenständiger Pixel-/Retro-Stil                                  |

Namen, Figuren, Texte und Assets des Originals werden nicht übernommen.

## 8. Inhalte (Beispiele, fiktiv)

Beispielformate: „Prompt oder Promi?“, „Sieben gegen den Kundenservice“, „Aktenzeichen WLAN“, „Bauer sucht Glasfaser“, „Die Höhle der Coaches“, „Heizung, Habe, Hoffen“.

MVP-Inhalt: 40 Formate/Sendungen, 12 Werbekunden, kleine WG-Basis-Besetzung (Einzug Ende Phase 0; 8 Bewohner als Zielumfang für den Vollausbau), 8 Cluster, 60 Ereignisse, 1 erste 3-stufige Romanze, **2 aktive fiktive Multi-Format-Plattformen** (**ClipRush**, **DeepView**; **LiveNest** ab `0.2` und **Posegram** danach sind bereits in `src/lib/config/platforms.json` angelegt, siehe [`platforms.md`](platforms.md)). (Umfangsvorschlag, kein Erfahrungswert.)

## 9. Technische Architektur

Die technische Umsetzung ist in [`architecture.md`](architecture.md) beschrieben. Dieses Kapitel fasst die spielrelevanten Vorgaben zusammen.

### 9.1 Prinzipien

- Deterministischer Simulationskern in TypeScript ohne UI-Abhängigkeit (testbar, seed-basiert).
- Trennung von Kern, UI und Inhaltspaketen.
- Offline-first: Service Worker, lokale Speicherung, kein Pflicht-Server.
- Keine echten Plattform-APIs; alles simuliert.

### 9.2 Stack

| Bereich     | Festlegung                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| Sprache     | TypeScript                                                                                                   |
| Framework   | SvelteKit + Svelte 5 (Runes), Tailwind CSS 4, adapter-static                                                 |
| Darstellung | Sendeplan und Karten; Hausansicht im MVP als Aufzug-/Menü-Navigation, Pixelgrafik (Canvas/PixiJS) ab 0.2/1.0 |
| Speicher    | IndexedDB (Spielstände), Export/Import als Datei                                                             |
| Offline     | Service Worker (bereits im Template vorhanden)                                                               |
| Tests       | Vitest, Playwright, Simulationstests mit festen Seeds                                                        |
| Narrativ    | Ink (inkjs) für Romanze und Ereignisketten (geplant)                                                         |
| Verteilung  | GitHub Pages, optional Selfhosting, optional Android-Wrapper                                                 |
| CI          | GitHub Actions (bereits im Template vorhanden)                                                               |

### 9.3 Modulstruktur (geplant)

- core/: Zeit, Wirtschaft, Reichweitenmodell, Ereignisse, Beziehungen, KI-Gegner.
- content/: Pakete (JSON) mit Validierung (JSON-Schema/Zod).
- ui/: Bildschirme, Komponenten, Hausansicht.
- config/: Plattformschwellen und Balancing (versioniert, mit Stand-Datum).

### 9.4 Beispielschemas

```
// Inhalt/Format
{
  "id": "fmt_kundenservice_survival",
  "title": "Sieben gegen den Kundenservice",
  "tags": { "topic": ["buerokratie","humor"], "format": ["challenge"],
            "tone": ["chaotisch"], "depth": ["einsteiger"] },
  "cost": { "money": 120, "energy": 3, "timeSlots": 2 },
  "fatigue": 0.15,
  "risk": { "controversy": 0.1 }
}

// Cluster
{
  "id": "cl_boardgame_hardcore",
  "size": 18000,
  "interests": { "brettspiele": 0.9, "reaction": 0.4, "sarkastisch": 0.6 },
  "loyalty": 0.8,
  "adTolerance": 0.4,
  "activity": { "mo-fr": [0,0,0.2,0.8], "sa-so": [0.1,0.5,0.7,0.9] }
}

// Plattformkonfiguration (Auszug aus src/lib/config/platforms.json)
{
  "version": "1.0.0",
  "asOf": "2026-12",
  "platforms": [
    {
      "id": "deepview",
      "name": "DeepView",
      "enabled": true,
      "formats": { "short": 0.7, "long": 1.4, "live": 0.9, "text": 0.5 },
      "algorithm": { "watchTimeWeight": 0.6, "searchRelevanceWeight": 0.4, "decayHalfLifeDays": 30 },
      "audience": ["adults25to44", "searchIntent"],
      "brandSafety": "high",
      "tiers": [
        { "id": "live", "subs": 50, "verified": true, "noLiveBan90d": true, "firstActivationHours": 24 },
        { "id": "basic", "subs": 500, "uploads90d": 3, "watchHours": 3000, "shortViews90d": 3000000 },
        { "id": "full", "subs": 1000, "watchHours": 4000, "shortViews90d": 10000000 }
      ]
    }
  ]
}

// Beziehung
{
  "id": "rel_haus_001",
  "stages": ["kennenlernen","flirt","paar","krise","trennung"],
  "triggers": { "flirt": { "coops": 2, "affinity": 0.5 } },
  "publicity": ["privat","teilweise","voll"],
  "clusterEffects": { "shipper": 0.3, "parasozial": -0.2 }
}
```

### 9.5 Mod-Pakete

Zunächst nur deklarative JSON-Pakete (Formate, Cluster, Ereignisse, Bewohner, Texte) mit Manifest (Name, Version, Autor, Lizenz, Abhängigkeiten). Keine ausführbaren Skripte in der ersten Version. Import mit Schema-Validierung und Kompatibilitätsprüfung.

## 10. UI und UX

- Mobile-first, Hochformat und Querformat, Touch-Bedienung, Tastaturnavigation am Desktop.
- Hauptansichten: Dashboard (Woche), Planer (Slots), Haus (Aufzug/Etagen), Inhalte, Verträge, Nachrichten, Auswertung.
- Wochenrückblick mit Ursachen-Erklärung („Warum war die Woche so?“).
- Planer: Slots kopieren, Wiederholungen, Vorschau mit erwarteter Reichweite und Risiko.
- Werbefilter passend zur erwarteten Reichweite.
- Tutorial als erster spielbarer Erfolg, keine langen Texte.
- Barrierefreiheit: Kontrast, Schriftgrößen, Farbfehlsichtigkeit, Reduzierung von Bewegung, Tastaturbedienung.
- Hinweis-System für Satire/sensible Themen; Inhaltswarnungen konfigurierbar.

## 11. Kunst und Audio

- Eigenständige Pixel-Retro-Optik, farbstarker Stil, Haus im Querschnitt.
- Bewohner als Pixelporträts mit austauschbaren Merkmalen.
- Musik: eigene oder frei lizenzierte Tracks (Lizenzen dokumentieren). Kurze Jingles bei Ereignissen.
- Alle Assets mit Herkunft und Lizenz im Repository erfassen.

## 12. Balancing und Qualitätssicherung

- Simulation läuft headless mit festen Seeds für Regressionstests.
- Zielkorridore: Phase 0 in 10–15 Min., erste Monetarisierung nach 3–5 Spielwochen bei regelmäßigem Engagement (ohne Engagement ca. 5–8 Wochen), keine dominante Einzelstrategie (Test: Spam-Kontroverse, Dauer-Live, Einzelnische, Dauer-Reaction).
- Telemetrie nur lokal und freiwillig (anonymer Export), keine Pflicht-Analytik.
- Playtests: erste 10 Minuten, Verständlichkeit der Ursachen-Erklärungen, Frustpunkte.
- Playtest-Fragen aus der Konkurrenzbeobachtung: Tutorial, umständliche Abläufe, Werbefilter, Komfortfunktionen.

## 13. Rechtliches und Ethik

- Eigenes Branding, fiktive Plattformen, keine realen Personen, Marken oder Logos.
- Mad-TV-Rechte: Struktur und Tonfall als Hommage, keine Übernahme von Assets, Namen oder Texten. TVTower-Lizenzbedingungen beachten; Code nicht übernehmen.
- Namensprüfung für „Madfluencer“ sowie für die vier Plattformnamen **ClipRush, DeepView, LiveNest und Posegram** wurde durch den Maintainer grob durchgeführt (Dezember 2026). Eine amtliche Markenrecherche (DPMA/EUIPO/TMview) ist damit nicht ersetzt, wurde aber für das Projekt als ausreichend bewertet. Dokumentation der Abgrenzung, Disclaimer und Altershinweis folgen vor Veröffentlichung (Issue #5).
- Reale Rechtsregeln erscheinen als Spielvereinfachung ohne Rechtsberatung.
- Satire gegenüber Gruppen sorgfältig prüfen; Beziehungsdrama ohne explizite Inhalte; Warnhinweis Alter 16+.
- Datenschutz: nur lokale Daten, keine Konten.

## 14. Roadmap

| Version      | Inhalt                                                                                                                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0.0 Prototyp | Simulationskern, Phase 0 (tageweise), ein Cluster-Set, Reichweitenformel inkl. Formatfaktor, Tests                                                                                                                                               |
| 0.1 MVP      | Phasen 0–2 (hybrid: Phase 0–1 Tag, ab Phase 2 Woche), ClipRush & DeepView (Live als Sekundärformat), Monetarisierung, Werbekennzeichnung, WG-Basis (Einzug Ende Phase 0, Aufzug-Menü), erste 3-stufige Romanze, 8 Cluster, 40 Formate, Speichern |
| 0.2          | LiveNest (dediziertes Live-Streaming), WG-Haus-Vollausbau (8–12 Bewohner, alle Etagen, Personal), Kooperationen, Reactions, voller Romanze-Ausbau (Ink), optionale Pixelgrafik-Hausansicht, Mod-Import                                           |
| 0.3          | Posegram (Bild/Stories/Community, falls nicht früher), Sender-Modus mit Sendeplan, Werbeblöcke, Rundfunkmeilenstein, Konkurrenz-KI                                                                                                               |
| 0.4          | Mogul-Phase, Übernahmen, Sabotage, Epiloge                                                                                                                                                                                                       |
| 1.0          | Politur, Lokalisierung (DE/EN), Barrierefreiheit, Pixel-Art/Audio, Content-Pakete, Android-Wrapper                                                                                                                                               |

MVP-Erfolgsfrage: Will der Spieler nach der Auswertung sofort die nächste Woche besser planen?

## 15. Risiken

| Risiko                            | Gegenmaßnahme                                                 |
| --------------------------------- | ------------------------------------------------------------- |
| Umfang zu groß                    | Strenger MVP (Phasen 0–2), Akte als Updates                   |
| Realitätsnähe veraltet            | Schwellen als Konfiguration mit Stand-Datum                   |
| Dominante Strategie (Kontroverse) | Langzeitkosten für Vertrauen und Werbekunden, Balancing-Tests |
| Rechtsrisiko Hommage/Marken       | Eigenes Branding, Namensprüfung                               |
| Unklare Ursachen für Spieler      | Erklärbare Auswertung als Pflichtfeature                      |
| Thematische Klischees             | Satirische Prüfung, Community-Review                          |
| Wartungsaufwand Content           | Datenpakete, Schema, Beitragsleitfaden                        |

## 16. Entscheidungen und offene Punkte

### 16.1 Festgelegte Grundsatzentscheidungen (Stand: 28.12.2026, Issue #4)

| Thema              | Entscheidung                                                                                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lizenz             | **Apache-2.0** für Quellcode beibehalten; Assets und Inhaltspakete getrennt (z. B. CC-BY-4.0 / CC0).                                                                                                  |
| Hauptname          | **„Madfluencer“** ist final (Markenrecherche durch den Maintainer durchgeführt).                                                                                                                      |
| Sprachstrategie    | **Deutsch zuerst**, i18n-Struktur (Textschlüssel) von Anfang an vorbereitet; Englisch ab Version `1.0`.                                                                                               |
| Rundenstruktur     | **Hybrid:** Phase 0–1 tageweise zum Einstieg, ab Phase 2 wöchentlicher Planer (7 Tage + Ereignis-Eingriffe).                                                                                          |
| Einzug ins WG-Haus | **Ende von Phase 0** (MVP `0.1` mit Haus-Basis; Vollausbau in `0.2`).                                                                                                                                 |
| Hausansicht im MVP | **Aufzug-/Menü-Navigation** (schnell, barrierefrei, mobile-first); Pixelgrafik-Querschnitt ab `0.2` / `1.0`.                                                                                          |
| Plattformmodell    | **Multi-Format-Feature-Matrix** mit 4 fiktiven Plattformen (**ClipRush**, **DeepView**, **LiveNest**, **Posegram**; MVP `0.1`: ClipRush & DeepView aktiv). Details in [`platforms.md`](platforms.md). |
| Romanze            | **Erste 3-stufige Romanze bereits im MVP (`0.1`)**; voller Ausbau (5 Stufen, Ink) in `0.2`.                                                                                                           |

### 16.2 Noch offen

1. **Finaler satirischer Untertitel** (vorerst „Madfluencer“ ohne Untertitel; Klärung im Rahmen von Branding/UI, Issue #21).

## 17. Quellen (Recherchegrundlage)

- TVTower: https://github.com/TVTower/TVTower
- ModTV: https://vanterraarts.itch.io/modtv
- Mad TV (Wikipedia): https://de.wikipedia.org/wiki/Mad_TV
- Mad TV Online: https://www.madtv-online.com/index
- Fernseh Tycoon: https://www.blitzcase.com/fernsehtycoon/
- Mad Television Tycoon (Steam): https://store.steampowered.com/app/3565020/Mad_Television_Tycoon/
- Youtubers Life: https://store.steampowered.com/app/428690/Youtubers_Life/
- Viral Creator Tycoon: https://store.steampowered.com/app/5818950
- TubeStar: https://github.com/mchall/TubeStar
- TV Studio Story: https://play.google.com/store/apps/details?id=net.kairosoft.android.television
- YouTube-Partnerprogramm: https://support.google.com/youtube/answer/72851?hl=de
- Erweitertes Partnerprogramm: https://support.google.com/youtube/answer/13429240?hl=de-DE
- TikTok Creator Rewards: https://support.tiktok.com/de/business-and-creator/creator-rewards-program/creator-rewards-program
- Twitch Affiliate: https://help.twitch.tv/s/article/joining-the-affiliate-program
- YouTube Live mobil: https://support.google.com/youtube/answer/9228390
- Rundfunklizenz: https://www.urheberrecht.de/rundfunklizenz/
- Werbekennzeichnung/MStV: https://itmr-legal.de/blog/instagram-medienstaatsvertrag
- Creator Economy Report 2026 (Gigapay): https://www.gigapay.com/blog/the-global-creator-economy-report-2026
- Digiday Creator Economy 2026: https://digiday.com/media/the-creator-economys-winners-and-losers-of-2026/
- Hype House: https://en.wikipedia.org/wiki/The_Hype_House
- Reaction Videos und Fair Use: https://www.mbhb.com/intelligence/snippets/reaction-videos-and-fair-use/
- Breakups auf YouTube (The Atlantic): https://www.theatlantic.com/technology/archive/2017/04/when-youtube-stars-breakup/521727/
