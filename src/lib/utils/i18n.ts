// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

/**
 * Lightweight, zero-dependency i18n helper (German-first, English planned for 1.0).
 * See `docs/architecture.md` §9 and Issue #12.
 */

export type Locale = 'de';

export type MessageParams = Record<string, string | number>;

export const de = {
  // App shell & navigation
  'app.title': 'Madfluencer',
  'app.subtitle': 'Phase 0 · Garage',
  'app.subtitleWg': 'Phase 1 · WG-Haus',
  'app.seedLabel': 'Seed #{seed}',
  'app.disclaimer':
    'Satirische Simulation mit fiktiven Plattformen (ClipRush, DeepView). Alle Daten bleiben lokal im Browser.',
  'nav.overview': 'Übersicht',
  'nav.planner': 'Planer',
  'nav.actions': 'Aktionen',
  'nav.report': 'Auswertung',
  'nav.elevator': 'WG-Aufzug',
  'nav.ariaLabel': 'Hauptnavigation',

  // Time labels (hybrid Phase 0: day-based, 4 slots per day)
  'time.phase0': 'Phase 0: Garage',
  'time.phase1': 'Phase 1: WG-Haus',
  'time.weekDay': 'Woche {week} · Tag {day}',
  'time.dayCount': 'Tag {day}',
  'time.slot.0': 'Morgen',
  'time.slot.1': 'Tag',
  'time.slot.2': 'Abend',
  'time.slot.3': 'Nacht',
  'time.slotHint.0': 'Ruhiger Start, ideal für Trends & Planung',
  'time.slotHint.1': 'Solide Grundaktivität im Feed',
  'time.slotHint.2': 'Prime Time: stärkste Zuschaueraktivität',
  'time.slotHint.3': 'Nachtschwärmer & hohe Ermüdungsgefahr',

  // Resources & KPIs
  'res.followers': 'Follower',
  'res.avgViewers': 'Ø Zuschauer',
  'res.money': 'Budget',
  'res.energy': 'Energie',
  'res.trust': 'Vertrauen',
  'res.burnout': 'Burnout',
  'res.trendKnowledge': 'Trendwissen',
  'res.reputation': 'Markenruf',
  'res.currencyValue': '{amount} €',
  'res.percentValue': '{amount}%',
  'res.fractionValue': '{current}/{max}',

  // Dashboard / Overview
  'overview.headline': 'Willkommen in der Garage.',
  'overview.headlineWg': 'Eingezogen ins WG-Haus!',
  'overview.intro':
    'Ein Smartphone, ein leicht schiefes Ringlicht und {viewers} Startzuschauer. Plane 4 Slots pro Tag, finde deine Nische und knacke die ersten 1.000 Follower.',
  'overview.nicheMissing': 'Noch keine Nische gewählt',
  'overview.nicheCurrent': 'Nische: {name}',
  'overview.equipmentCurrent': 'Setup: {name}',
  'overview.ctaPlan': 'Tag planen',
  'overview.ctaActions': 'Aktionen & Nische',
  'overview.ctaReport': 'Letzte Auswertung',
  'overview.ctaElevator': 'Zum WG-Aufzug',
  'overview.milestonesTitle': 'Fortschritt zu den ersten Schwellen',
  'overview.milestoneGraduation': 'Einzug ins WG-Haus ({current}/{target} Follower)',
  'overview.milestoneStableDays': 'Stabiler Rhythmus ({current}/{target} Tage)',
  'overview.milestoneNiche': 'Feste Nische gewählt',
  'overview.milestoneDeepViewLive': 'DeepView Live (50 Abos)',
  'overview.milestoneDeepViewBasic': 'DeepView Basis (500 Abos)',
  'overview.milestoneClipRushLive': 'ClipRush Live (1.000 Follower)',
  'overview.milestoneDone': 'Erreicht',
  'overview.milestoneOpen': 'Offen',
  'overview.weekSummaryTitle': 'Wochenübersicht (letzte {days} Tage)',
  'overview.weekSummaryEmpty':
    'Noch keine Tage simuliert. Belege deinen ersten Tagesplan und starte die Simulation!',
  'overview.weekReach': 'Gesamtreichweite',
  'overview.weekFollowers': 'Neue Follower',
  'overview.weekIncome': 'Einnahmen',
  'overview.weekTopDay': 'Stärkster Tag',
  'overview.recentReachLabel': 'Reichweite der letzten Tage',
  'overview.readyToGraduateTitle': 'Du hast es aus der Garage geschafft!',
  'overview.readyToGraduateBody':
    'Stabiler Rhythmus, klare Nische und über 1.000 Follower. Die Einladung ins WG-Haus liegt im Briefkasten.',
  'overview.newRun': 'Neuer Durchlauf',

  // Planner
  'planner.title': 'Tagesplaner · Woche {week}, Tag {day}',
  'planner.subtitle':
    'Belege alle 4 Zeitfenster. Phase 0 läuft tageweise, damit du jede Anpassung sofort spürst.',
  'planner.copyPrevious': 'Vortag kopieren',
  'planner.simulateDay': 'Tag simulieren',
  'planner.actionLabel': 'Aktion',
  'planner.platformLabel': 'Plattform',
  'planner.noPlatform': 'Keine Plattform nötig',
  'planner.previewTitle': 'Vorschau',
  'planner.previewReach': 'Erw. Reichweite',
  'planner.previewReachRange': '{min}–{max}',
  'planner.previewFollowers': 'Erw. Follower',
  'planner.previewIncome': 'Erw. Einnahmen',
  'planner.previewEnergy': 'Energie',
  'planner.previewTrend': 'Trendwissen',
  'planner.previewRisk': 'Risiko',
  'planner.previewFactor': 'Formatfaktor',
  'planner.previewFit': 'Nischen-Fit',
  'planner.previewSaturation': 'Frische',
  'planner.risk.low': 'Niedrig',
  'planner.risk.medium': 'Mittel',
  'planner.risk.high': 'Hoch',
  'planner.warnNoNiche': 'Ohne Nische streut dein Inhalt stark (geringerer Fit).',
  'planner.warnLiveLocked':
    'Offizielle Live-Freischaltung erst ab {threshold} ({platform}). Test-Stream startet winzig.',
  'planner.warnSaturation': 'Wiederholung senkt die Reichweite spürbar — Format abwechseln!',
  'planner.warnLowEnergy': 'Wenig Energie! Pausieren vermeidet Qualitätsverlust & Burnout.',
  'planner.warnNightFatigue': 'Nacht-Produktion kostet extra Kraft.',
  'planner.summaryTitle': 'Tages-Check',
  'planner.summaryEnergyEnd': 'Energie nach dem Tag',
  'planner.summaryTotalReach': 'Erw. Gesamtreichweite',
  'planner.summaryTotalIncome': 'Erw. Einnahmen',

  // Actions (slot types)
  'action.short.name': 'Kurzvideo',
  'action.short.desc': 'Schnell produziert, stark auf ClipRush. Ideal für neue Follower.',
  'action.long.name': 'Langvideo',
  'action.long.desc': 'Mehr Tiefe und bessere Bindung, glänzt besonders auf DeepView.',
  'action.live.name': 'Live-Stream',
  'action.live.desc': 'Direkter Draht zum Chat, aber hohes Risiko & Energiebedarf am Anfang.',
  'action.trend.name': 'Trend beobachten',
  'action.trend.desc': 'Baut Trendwissen auf und verbessert den nächsten Schub.',
  'action.pause.name': 'Pause',
  'action.pause.desc': 'Lädt Energie auf, senkt Burnout und erholt die Format-Sättigung.',

  // Platforms
  'platform.cliprush.name': 'ClipRush',
  'platform.cliprush.tagline': 'Schneller Viral-Feed · stark bei Kurzvideos',
  'platform.deepview.name': 'DeepView',
  'platform.deepview.tagline': 'Suche & Langform · nachhaltiger Aufbau',

  // Equipment (keys referenced directly by balancing.json)
  'equipment.starterPhoneRinglight': 'Smartphone + Ringlicht',
  'equipment.clipMicTripod': 'Clip-Mikro + Stativ',
  'equipment.usbMicSoftbox': 'USB-Mikro + Softbox',
  'equipment.cameraStudioKit': 'Kamera + Studio-Kit',

  // Actions tab (equipment + niche)
  'actions.title': 'Aktionen & Setup',
  'actions.subtitle': 'Investiere in besseres Equipment und schärfe dein Profil mit einer Nische.',
  'actions.equipmentTitle': 'Equipment verbessern',
  'actions.equipmentOwned': 'Im Einsatz',
  'actions.equipmentNext': 'Nächste Stufe',
  'actions.equipmentLocked': 'Erst vorherige Stufe kaufen',
  'actions.equipmentBuy': 'Kaufen ({cost} €)',
  'actions.equipmentQuality': 'Qualität: ×{multiplier}',
  'actions.equipmentLiveMin': 'Live-Mindestqualität: {percent}%',
  'actions.equipmentMissingMoney': 'Es fehlen {amount} €',
  'actions.equipmentMaxed': 'Volles Garagen-Studio erreicht!',
  'actions.nicheTitle': 'Nische wählen',
  'actions.nicheSubtitle':
    'Eine klare Nische erhöht den Tag-Fit deiner Formate. Ein späterer Wechsel kostet kurzfristig etwas Reichweite.',
  'actions.nicheSelected': 'Aktive Nische',
  'actions.nicheSelect': 'Nische wählen',
  'actions.nicheSwitch': 'Wechseln',
  'actions.nicheSwitchWarning': 'Ein Nischenwechsel dämpft den nächsten Tag kurzfristig.',
  'actions.clusterSize': 'Zielgruppe: {size}',
  'actions.clusterLoyalty': 'Loyalität: {percent}%',
  'actions.clusterAdTolerance': 'Werbetoleranz: {percent}%',

  // Starter clusters
  'cluster.cl_gaming.name': 'Gaming & Retro',
  'cluster.cl_gaming.desc': 'Treue Community, abends und freitags besonders aktiv.',
  'cluster.cl_buero.name': 'Bürokratie & Alltag',
  'cluster.cl_buero.desc': 'Liebt trockenen Humor über Formulare, Technik-Pannen und Heimwerken.',
  'cluster.cl_lifestyle.name': 'Lifestyle & Prep',
  'cluster.cl_lifestyle.desc': 'Große Zielgruppe, sehr offen für Marken und Tutorials.',
  'cluster.cl_truecrime.name': 'True Crime & Doku',
  'cluster.cl_truecrime.desc': 'Hohe Loyalität für Langform und späte Abende.',

  // Report / Recap ("Warum war die Woche so?")
  'report.emptyTitle': 'Noch keine Auswertung vorhanden',
  'report.emptyBody': 'Plane deinen ersten Tag im Planer und simuliere ihn.',
  'report.title': 'Auswertung · Woche {week}, Tag {day}',
  'report.headlineBadge': 'Rundenbericht',
  'report.whyTitle': 'Warum war der Tag so?',
  'report.whySubtitle': 'Die drei stärksten Einflussfaktoren deiner letzten Simulation:',
  'report.slotsTitle': 'Ablauf im Detail',
  'report.newsLabel': 'Feed-Notiz',
  'report.motivationTitle': 'Nächster Schritt',
  'report.ctaNextDay': 'Nächsten Tag planen',
  'report.ctaUpgrade': 'Equipment ansehen',
  'report.ctaElevator': 'Einladung ins WG-Haus öffnen',
  'report.deltaReach': 'Reichweite',
  'report.deltaFollowers': 'Follower',
  'report.deltaIncome': 'Einnahmen',
  'report.deltaEnergy': 'Energie',
  'report.deltaTrust': 'Vertrauen',
  'report.deltaBurnout': 'Burnout',
  'report.weekRecapTitle': 'Wochenrückblick (Woche {week})',
  'report.weekRecapBody':
    'In den letzten {days} Tagen hast du {reach} Reichweite erzielt, {followers} neue Follower gewonnen und {income} € gesammelt.',

  // Top-3 Factor explanations
  'factor.niche_fit.label': 'Nischen-Fit',
  'factor.niche_fit.pos':
    'Deine gewählte Nische hat deine Zielgruppe sauber getroffen (+{impact} Reichweite).',
  'factor.niche_fit.neg':
    'Ohne klare Nische ging viel Reichweite im Streuverlust unter ({impact}).',
  'factor.platform_format.label': 'Format & Plattform',
  'factor.platform_format.pos':
    'Die Kombination aus Format und Plattform passte stark zusammen (+{impact}).',
  'factor.platform_format.neg':
    'Falsches Format für die gewählte Plattform bremste die Ausspielung ({impact}).',
  'factor.equipment_quality.label': 'Setup-Qualität',
  'factor.equipment_quality.pos':
    'Dein Equipment hob die Produktionsqualität spürbar an (+{impact}).',
  'factor.equipment_quality.neg':
    'Einfaches Setup oder fehlende Live-Mindestqualität limitierte die Aufrufe ({impact}).',
  'factor.saturation.label': 'Format-Abwechslung',
  'factor.saturation.pos': 'Gute Mischung und Pausen hielten dein Publikum neugierig (+{impact}).',
  'factor.saturation.neg':
    'Zu viele Wiederholungen führten zu Sättigung bei den Zuschauern ({impact}).',
  'factor.trend_knowledge.label': 'Trendwissen',
  'factor.trend_knowledge.pos':
    'Deine Trendbeobachtung gab den richtigen Impuls zur rechten Zeit (+{impact}).',
  'factor.trend_knowledge.neg':
    'Wenig Trendwissen ließ aktuelle Wellen ungenutzt verstreichen ({impact}).',
  'factor.timing.label': 'Sendezeit',
  'factor.timing.pos': 'Gut gewählte Tageszeiten trafen aktive Zuschauercluster (+{impact}).',
  'factor.timing.neg': 'Ungünstige Uhrzeiten reduzierten die erreichbaren Zuschauer ({impact}).',
  'factor.burnout.label': 'Energie & Fokus',
  'factor.burnout.pos': 'Erholte Produktionen sorgten für spürbar stärkere Ergebnisse (+{impact}).',
  'factor.burnout.neg': 'Erschöpfung und Burnout drückten auf Qualität und Wirkung ({impact}).',

  // Motivational tips ("Will der Spieler sofort die nächste Woche besser planen?")
  'motivation.graduate':
    'Die Garage ist Geschichte! Öffne den WG-Aufzug und sieh dir dein nächstes Kapitel an.',
  'motivation.pickNiche':
    'Tipp: Wähle unter „Aktionen“ eine Nische — dann springt deine Reichweite beim nächsten Tag deutlich an.',
  'motivation.buyUpgrade':
    'Du hast genug Budget für „{equipment}“! Das nächste Upgrade pusht jedes Format sofort.',
  'motivation.recoverEnergy':
    'Deine Energie ist knapp. Baue morgen mindestens eine Pause ein, damit kein Burnout bremst.',
  'motivation.mixFormats':
    'Deine Formate ermüden das Publikum. Teste morgen eine andere Plattform oder eine Beobachtungspause.',
  'motivation.useTrend':
    'Dein Trendwissen ist gefüllt — plane morgen ein Kurzvideo auf ClipRush oder ein Langvideo auf DeepView!',
  'motivation.keepMomentum':
    'Starker Rhythmus! Feile am Abend-Slot — dort sind die meisten Zuschauer online.',

  // Satirical news/feed notes
  'news.day0': 'Dein Nachbar fragt, warum aus der Garage ständig ein Ringlicht leuchtet.',
  'news.day1': 'Ein Kommentar unter deinem Video lautet: „Erster!“ — er kam von deinem Zweitkonto.',
  'news.day2': 'ClipRush ändert angeblich den Algorithmus. Niemand weiß wie, alle posten trotzdem.',
  'news.day3': 'DeepView lobt „authentische Garagen-Ästhetik“. Eigentlich war nur die Heizung aus.',
  'news.day4':
    'Ein Mikro-Trend über schief aufgehängte Steckerleisten bringt überraschend treue Klicks.',
  'news.day5': 'Zwei Zuschauer diskutieren 20 Minuten lang im Chat über deinen Hintergrund-Karton.',
  'news.day6': 'Gerücht aus der Szene: Ein großes WG-Haus sucht bald neue Gesichter.',

  // WG-Haus Elevator view (Phase 0 graduation transition, GDD §5.1 / §6.8)
  'elevator.title': 'Aufzug · WG-Haus',
  'elevator.subtitle':
    'Hommage-Navigation durch die Etagen. Mit deinem Einzug am Ende von Phase 0 öffnen sich die nächsten Türen.',
  'elevator.lockedHint':
    'Erreiche 1.000 Follower, mindestens 7 stabile Tage und wähle eine Nische, um die Einladung ins WG-Haus anzunehmen.',
  'elevator.unlockedBanner': 'Einzug abgeschlossen! Die Basis-Etagen stehen bereit.',
  'elevator.floor.status.done': 'Abgeschlossen',
  'elevator.floor.status.active': 'Aktiv (Basis)',
  'elevator.floor.status.locked': 'Gesperrt ({version})',
  'elevator.floor.garage.label': 'Keller · Garage',
  'elevator.floor.garage.desc': 'Smartphone, Ringlicht und die ersten 1.000 Follower.',
  'elevator.floor.kitchen.label': 'EG · WG-Küche',
  'elevator.floor.kitchen.desc': 'Gemeinschaftsraum, Kaffee und erste Hausregeln.',
  'elevator.floor.living.label': '1. OG · Creator-WG',
  'elevator.floor.living.desc': 'Basis-Besetzung eingezogen — Kooperationen starten ab 0.2.',
  'elevator.floor.studio.label': '2. OG · Studio',
  'elevator.floor.studio.desc': 'Mehrkamera-Setup, Lichtanlage und Live-Ecke.',
  'elevator.floor.office.label': '3. OG · Schnitt & Agentur',
  'elevator.floor.office.desc': 'Werbeverträge, Recht & Schnitt-Pipeline.',
  'elevator.floor.roof.label': 'Dach · Sendezentrale',
  'elevator.floor.roof.desc': 'Vom Creator-Kanal zum eigenen linearen Sender.',
  'elevator.residentsTitle': 'Deine ersten WG-Nachbarn',
  'elevator.enterButton': 'Ins WG-Haus einziehen',
  'elevator.keepPlaying': 'Weiter in Phase 0 testen',
  'elevator.startFresh': 'Neuen Durchlauf starten',

  // Toasts
  'toast.nicheSelected': 'Nische gewählt: {name}',
  'toast.equipmentBought': 'Neues Setup aktiv: {name}',
  'toast.daySimulated': 'Tag {day} simuliert: +{followers} Follower',
  'toast.copiedPlan': 'Plan vom Vortag übernommen.',
  'toast.graduationReady': 'Meilenstein erreicht! Einladung ins WG-Haus verfügbar.',
  'toast.enteredWg': 'Willkommen im WG-Haus! Aufzug freigeschaltet.',
  'toast.newRun': 'Neuer Phase-0-Durchlauf gestartet.',
  'toast.loadedSave': 'Spielstand geladen.',
  'toast.noSaveFound': 'Keinen gespeicherten Spielstand gefunden.',
  'toast.saveCreated': 'Spielstand gespeichert.',
  'overview.saveGame': 'Spielstand speichern',
  'overview.loadGame': 'Spielstand laden',
} as const;

export type TranslationKey = keyof typeof de;

const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = {
  de,
};

let currentLocale: Locale = 'de';

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

/**
 * Translates a typed key for the active locale, interpolating `{param}` placeholders.
 */
export function t(key: TranslationKey, params?: MessageParams): string {
  const dict = DICTIONARIES[currentLocale];
  const template = dict[key];
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (_match, paramName: string) => {
    if (Object.prototype.hasOwnProperty.call(params, paramName)) {
      return String(params[paramName]);
    }
    return `{${paramName}}`;
  });
}

/**
 * Translates a dynamic key string safely (e.g. `nameKey` loaded from balancing.json).
 * Falls back to the raw key when unknown so missing keys stay visible during development.
 */
export function tDynamic(key: string, params?: MessageParams): string {
  const dict = DICTIONARIES[currentLocale] as Record<string, string>;
  const template = dict[key];
  if (template === undefined) return key;
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (_match, paramName: string) => {
    if (Object.prototype.hasOwnProperty.call(params, paramName)) {
      return String(params[paramName]);
    }
    return `{${paramName}}`;
  });
}
