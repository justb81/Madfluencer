// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

/**
 * Pure, deterministic Phase 0 (Garage) simulation engine (`docs/architecture.md` §5.4).
 *
 * Uses validated configuration from `$lib/config` and declarative content from `$lib/content`.
 * Must stay free of Svelte, SvelteKit runtime helpers, UI/state imports, and browser/DOM APIs.
 */

import {
  balancingConfig,
  platformsConfig,
  type EquipmentTierConfig,
  type PlatformConfig,
} from '$lib/config/index.js';
import { contentConfig, type Cluster, type Resident } from '$lib/content/index.js';
import {
  createRng,
  getFormatFactor,
  type GameTime,
  type Resources,
  type XorShift128Plus,
} from './index.js';

export type Phase0ActionId = 'short' | 'long' | 'live' | 'trend' | 'pause' | 'engage';
export type ContentActionId = 'short' | 'long' | 'live';
export type PlatformId = 'cliprush' | 'deepview';
export type RiskLevel = 'low' | 'medium' | 'high';
export type FactorId =
  | 'niche_fit'
  | 'platform_format'
  | 'equipment_quality'
  | 'saturation'
  | 'trend_knowledge'
  | 'timing'
  | 'burnout';

export interface SlotPlan {
  action: Phase0ActionId;
  platformId: PlatformId;
}

export interface SlotPreview {
  slotIndex: number;
  action: Phase0ActionId;
  platformId: PlatformId;
  expectedReach: number;
  minReach: number;
  maxReach: number;
  expectedFollowers: number;
  expectedIncome: number;
  energyDelta: number;
  trendDelta: number;
  risk: RiskLevel;
  formatFactor: number;
  nicheFit: number;
  saturation: number;
  warnings: SlotWarning[];
}

export interface SlotWarning {
  code: 'no_niche' | 'live_locked' | 'saturation' | 'low_energy' | 'night_fatigue';
  platformId?: PlatformId;
  threshold?: number;
}

export interface FactorExplanation {
  id: FactorId;
  direction: 'positive' | 'negative';
  /** Signed reach contribution estimate used for ranking and display. */
  impact: number;
  labelKey: `factor.${FactorId}.label`;
  descriptionKey: `factor.${FactorId}.pos` | `factor.${FactorId}.neg`;
}

export interface SlotOutcome {
  slotIndex: number;
  action: Phase0ActionId;
  platformId: PlatformId;
  reach: number;
  followersGained: number;
  income: number;
  energyDelta: number;
  trendDelta: number;
  trustDelta: number;
  burnoutDelta: number;
  liveViewers: number | null;
  warnings: SlotWarning[];
}

export interface DayReport {
  dayNumber: number;
  week: number;
  day: number;
  slots: SlotOutcome[];
  totalReach: number;
  followersGained: number;
  followersAfter: number;
  avgViewersAfter: number;
  income: number;
  energyDelta: number;
  trustDelta: number;
  burnoutDelta: number;
  trendDelta: number;
  topFactors: FactorExplanation[];
  newsKey: `news.day${0 | 1 | 2 | 3 | 4 | 5 | 6}`;
  motivationKey:
    | 'motivation.graduate'
    | 'motivation.pickNiche'
    | 'motivation.buyUpgrade'
    | 'motivation.recoverEnergy'
    | 'motivation.mixFormats'
    | 'motivation.useTrend'
    | 'motivation.keepMomentum';
  motivationEquipmentKey?: string;
}

export interface WeekSummary {
  week: number;
  daysPlayed: number;
  totalReach: number;
  totalFollowersGained: number;
  totalIncome: number;
  bestDayNumber: number | null;
  bestDayReach: number;
  recentReports: DayReport[];
}

export interface Phase0Milestones {
  graduationFollowers: number;
  graduationStableDays: number;
  requireNiche: boolean;
  deepViewLiveThreshold: number;
  deepViewBasicThreshold: number;
  clipRushLiveThreshold: number;
  hasNiche: boolean;
  deepViewLiveUnlocked: boolean;
  deepViewBasicUnlocked: boolean;
  clipRushLiveUnlocked: boolean;
  readyToGraduate: boolean;
}

export interface Phase0State {
  seed: number;
  rngStep: number;
  time: GameTime;
  completedDays: number;
  followers: number;
  avgViewers: number;
  initialViewers: number;
  platformFollowers: Record<PlatformId, number>;
  resources: Resources;
  equipmentLevel: number;
  nicheId: string | null;
  nicheSwitchPenaltyDays: number;
  recentActions: Phase0ActionId[];
  currentPlan: SlotPlan[];
  previousPlan: SlotPlan[] | null;
  history: DayReport[];
  inWgHouse: boolean;
}

export interface WgFloor {
  id: 'garage' | 'kitchen' | 'living' | 'studio' | 'office' | 'roof';
  level: number;
  status: 'done' | 'active' | 'locked';
  version?: string;
}

export const PHASE0_SLOTS_PER_DAY = balancingConfig.time.slotsPerDay;
export const PHASE0_DAYS_PER_WEEK = balancingConfig.time.daysPerWeek;

const STARTER_CLUSTER_IDS = ['cl_gaming', 'cl_buero', 'cl_lifestyle', 'cl_truecrime'] as const;
const ENABLED_PLATFORM_IDS: readonly PlatformId[] = ['cliprush', 'deepview'];

const BASE_ENERGY_COST: Record<Phase0ActionId, number> = {
  short: 18,
  long: 28,
  live: 34,
  trend: 10,
  pause: -26,
  engage: 12,
};

const FOLLOWER_CONVERSION: Record<ContentActionId, number> = {
  short: 0.06,
  long: 0.09,
  live: 0.12,
};

const INCOME_PER_REACH: Record<ContentActionId, number> = {
  short: 0.12,
  long: 0.18,
  live: 0.24,
};

const SLOT_TIMING_FACTOR: readonly number[] = [0.85, 1.0, 1.25, 0.92];
const NEWS_KEYS = [
  'news.day0',
  'news.day1',
  'news.day2',
  'news.day3',
  'news.day4',
  'news.day5',
  'news.day6',
] as const;

export function isContentAction(action: Phase0ActionId): action is ContentActionId {
  return action === 'short' || action === 'long' || action === 'live';
}

export function getEnabledPlatforms(): PlatformConfig[] {
  return platformsConfig.platforms.filter(
    (p) => p.enabled && ENABLED_PLATFORM_IDS.includes(p.id as PlatformId),
  );
}

export function getStarterClusters(): Cluster[] {
  return STARTER_CLUSTER_IDS.map((id) => contentConfig.clusters.find((c) => c.id === id)).filter(
    (c): c is Cluster => c !== undefined,
  );
}

export function getWgResidents(): readonly Resident[] {
  return contentConfig.residents;
}

export function getEquipmentTiers(): readonly EquipmentTierConfig[] {
  return balancingConfig.phase0.equipmentTiers;
}

export function getCurrentEquipment(state: Phase0State): EquipmentTierConfig {
  const tiers = getEquipmentTiers();
  return tiers[Math.min(state.equipmentLevel, tiers.length - 1)]!;
}

export function getNextEquipment(state: Phase0State): EquipmentTierConfig | null {
  const tiers = getEquipmentTiers();
  const nextIndex = state.equipmentLevel + 1;
  return nextIndex < tiers.length ? tiers[nextIndex]! : null;
}

export function getLiveThreshold(platformId: PlatformId): number {
  const platform = platformsConfig.platforms.find((p) => p.id === platformId);
  const liveTier = platform?.tiers.find((tier) => tier.id === 'live');
  return liveTier?.followers ?? liveTier?.subs ?? 0;
}

export function getTierThreshold(platformId: PlatformId, tierId: string): number {
  const platform = platformsConfig.platforms.find((p) => p.id === platformId);
  const tier = platform?.tiers.find((item) => item.id === tierId);
  return tier?.followers ?? tier?.subs ?? 0;
}

export function createDefaultPlan(): SlotPlan[] {
  return [
    { action: 'trend', platformId: 'cliprush' },
    { action: 'short', platformId: 'cliprush' },
    { action: 'long', platformId: 'deepview' },
    { action: 'pause', platformId: 'cliprush' },
  ];
}

function createSeededRng(seed: number, step: number): XorShift128Plus {
  const rng = createRng(seed);
  for (let i = 0; i < step; i += 1) {
    rng.random();
  }
  return rng;
}

export function createPhase0State(seed = 42): Phase0State {
  const initRes = balancingConfig.phase0.initialResources;
  const baseReach = balancingConfig.phase0.baseReach;
  const rng = createRng(seed);
  const initialViewers = rng.integer(baseReach.initialViewersMin, baseReach.initialViewersMax);

  return {
    seed,
    rngStep: 1,
    time: { week: 1, day: 1, slot: 0, phase: 0 },
    completedDays: 0,
    followers: baseReach.startingFollowers,
    avgViewers: initialViewers,
    initialViewers,
    platformFollowers: { cliprush: 0, deepview: 0 },
    resources: {
      money: initRes.money,
      energy: initRes.energy,
      maxEnergy: initRes.maxEnergy,
      trust: initRes.trust,
      brandReputation: initRes.brandReputation,
      trendKnowledge: initRes.trendKnowledge,
      burnout: 0,
    },
    equipmentLevel: 0,
    nicheId: null,
    nicheSwitchPenaltyDays: 0,
    recentActions: [],
    currentPlan: createDefaultPlan(),
    previousPlan: null,
    history: [],
    inWgHouse: false,
  };
}

export function getMilestones(state: Phase0State): Phase0Milestones {
  const grad = balancingConfig.phase0.graduation;
  const deepViewLiveThreshold = getLiveThreshold('deepview');
  const deepViewBasicThreshold = getTierThreshold('deepview', 'basic');
  const clipRushLiveThreshold = getLiveThreshold('cliprush');
  const hasNiche = state.nicheId !== null;
  const readyToGraduate =
    state.followers >= grad.targetFollowers &&
    state.completedDays >= grad.minStableDays &&
    (!grad.requireNiche || hasNiche);

  return {
    graduationFollowers: grad.targetFollowers,
    graduationStableDays: grad.minStableDays,
    requireNiche: grad.requireNiche,
    deepViewLiveThreshold,
    deepViewBasicThreshold,
    clipRushLiveThreshold,
    hasNiche,
    deepViewLiveUnlocked: state.platformFollowers.deepview >= deepViewLiveThreshold,
    deepViewBasicUnlocked: state.platformFollowers.deepview >= deepViewBasicThreshold,
    clipRushLiveUnlocked: state.platformFollowers.cliprush >= clipRushLiveThreshold,
    readyToGraduate,
  };
}

export function getWgFloors(state: Phase0State): WgFloor[] {
  const garageDone = state.inWgHouse || getMilestones(state).readyToGraduate;
  const wgActive = state.inWgHouse;

  return [
    { id: 'roof', level: 5, status: 'locked', version: '0.3' },
    { id: 'office', level: 4, status: 'locked', version: '0.2' },
    { id: 'studio', level: 3, status: 'locked', version: '0.2' },
    {
      id: 'living',
      level: 2,
      status: wgActive ? 'active' : 'locked',
      version: wgActive ? undefined : 'Phase 0',
    },
    {
      id: 'kitchen',
      level: 1,
      status: wgActive ? 'active' : 'locked',
      version: wgActive ? undefined : 'Phase 0',
    },
    {
      id: 'garage',
      level: 0,
      status: garageDone ? 'done' : 'active',
    },
  ];
}

function getSaturationMultiplier(recentActions: readonly Phase0ActionId[], action: Phase0ActionId) {
  if (!isContentAction(action)) return 1.0;
  const window = recentActions.slice(-6);
  const repeats = window.filter((entry) => entry === action).length;
  if (repeats === 0) return 1.0;
  if (repeats === 1) return 0.96;
  if (repeats === 2) return 0.85;
  if (repeats === 3) return 0.72;
  return 0.6;
}

function getNicheFit(state: Phase0State, action: ContentActionId, platformId: PlatformId): number {
  if (!state.nicheId) return 0.62;
  const cluster = contentConfig.clusters.find((c) => c.id === state.nicheId);
  if (!cluster) return 0.62;

  // Slightly align cluster traits with formats and platforms for meaningful niche identity.
  let synergy = 0.88 + cluster.loyalty * 0.22;
  if (state.nicheId === 'cl_truecrime' && action === 'long' && platformId === 'deepview') {
    synergy += 0.1;
  } else if (state.nicheId === 'cl_gaming' && action === 'live') {
    synergy += 0.08;
  } else if (state.nicheId === 'cl_lifestyle' && action === 'short' && platformId === 'cliprush') {
    synergy += 0.09;
  } else if (state.nicheId === 'cl_buero' && action === 'short') {
    synergy += 0.07;
  }

  if (state.nicheSwitchPenaltyDays > 0) {
    synergy *= 0.82;
  }
  return Math.min(1.2, synergy);
}

interface SlotCalculation {
  expectedReach: number;
  expectedFollowers: number;
  expectedIncome: number;
  energyDelta: number;
  trendDelta: number;
  trustDelta: number;
  burnoutDelta: number;
  risk: RiskLevel;
  formatFactor: number;
  nicheFit: number;
  saturation: number;
  warnings: SlotWarning[];
  factorImpacts: Record<FactorId, number>;
}

function evaluateSlot(
  state: Phase0State,
  slotIndex: number,
  plan: SlotPlan,
  energyBefore: number,
  burnoutBefore: number,
  trendBefore: number,
  recentActions: readonly Phase0ActionId[],
): SlotCalculation {
  const warnings: SlotWarning[] = [];
  const factorImpacts: Record<FactorId, number> = {
    niche_fit: 0,
    platform_format: 0,
    equipment_quality: 0,
    saturation: 0,
    trend_knowledge: 0,
    timing: 0,
    burnout: 0,
  };

  if (plan.action === 'pause') {
    const recovery = Math.min(state.resources.maxEnergy - energyBefore, -BASE_ENERGY_COST.pause);
    const burnoutRecovery = Math.min(burnoutBefore, 8);
    if (burnoutBefore >= balancingConfig.phase0.initialResources.burnoutThreshold) {
      factorImpacts.burnout = 18;
    }
    factorImpacts.saturation = 14;
    return {
      expectedReach: 0,
      expectedFollowers: 0,
      expectedIncome: 0,
      energyDelta: recovery,
      trendDelta: 0,
      trustDelta: 1,
      burnoutDelta: -burnoutRecovery,
      risk: 'low',
      formatFactor: 1,
      nicheFit: 1,
      saturation: 1,
      warnings,
      factorImpacts,
    };
  }

  if (plan.action === 'engage') {
    // Engagement: interact with other creators' content to boost algorithm visibility
    // Costs energy, no direct followers, but multiplies follower gain from content slots same day
    // Energy cost reflects the effort of meaningful interaction (likes, comments)
    const engagementCost = BASE_ENERGY_COST.engage;

    return {
      expectedReach: 0,
      expectedFollowers: 0,
      expectedIncome: 0,
      energyDelta: -engagementCost,
      trendDelta: 0,
      trustDelta: 0,
      burnoutDelta: 0,
      risk: energyBefore < engagementCost ? 'medium' : 'low',
      formatFactor: 1,
      nicheFit: 1,
      saturation: 1,
      warnings,
      factorImpacts,
    };
  }

  if (plan.action === 'trend') {
    const energyCost = BASE_ENERGY_COST.trend;
    const trendGain = slotIndex === 0 ? 3 : 2;
    factorImpacts.trend_knowledge = trendGain * 14;
    if (energyBefore < 25) warnings.push({ code: 'low_energy' });
    return {
      expectedReach: 0,
      expectedFollowers: 0,
      expectedIncome: 0,
      energyDelta: -energyCost,
      trendDelta: trendGain,
      trustDelta: 0,
      burnoutDelta: energyCost * 0.08,
      risk: energyBefore < 25 ? 'medium' : 'low',
      formatFactor: 1,
      nicheFit: 1,
      saturation: 1,
      warnings,
      factorImpacts,
    };
  }

  const isNight = slotIndex === 3;
  const energyCost = BASE_ENERGY_COST[plan.action] + (isNight ? 4 : 0);
  if (isNight) warnings.push({ code: 'night_fatigue' });
  if (energyBefore < energyCost) warnings.push({ code: 'low_energy' });
  if (!state.nicheId) warnings.push({ code: 'no_niche' });

  const equipment = getCurrentEquipment(state);
  const baseByPlatform = balancingConfig.phase0.baseReach.byPlatform;
  const platformBase = baseByPlatform[plan.platformId] ?? 0;
  const formatFactor = getFormatFactor(plan.platformId, plan.action, platformsConfig.platforms);
  const nicheFit = getNicheFit(state, plan.action, plan.platformId);
  const saturation = getSaturationMultiplier(recentActions, plan.action);
  if (saturation <= 0.85) warnings.push({ code: 'saturation' });

  const liveThreshold = getLiveThreshold(plan.platformId);
  const liveUnlocked = state.platformFollowers[plan.platformId] >= liveThreshold;
  let liveScale = 1.0;
  if (plan.action === 'live' && !liveUnlocked) {
    warnings.push({ code: 'live_locked', platformId: plan.platformId, threshold: liveThreshold });
    liveScale = 0.35;
  }

  const equipmentMult =
    plan.action === 'live' && equipment.minLiveQuality < 0.5
      ? equipment.qualityMultiplier * 0.78
      : equipment.qualityMultiplier;

  const timingFactor = SLOT_TIMING_FACTOR[slotIndex] ?? 1.0;
  const trendMult = 1 + Math.min(0.45, trendBefore * 0.06);
  const burnoutThreshold = balancingConfig.phase0.initialResources.burnoutThreshold;
  const energyFactor =
    energyBefore < 25 || burnoutBefore >= burnoutThreshold
      ? Math.max(0.55, 1 - Math.max(burnoutBefore, 20 - energyBefore) / 90)
      : 1.0;
  const audienceMomentum = 1 + Math.min(4.0, Math.sqrt(state.followers) / 8);

  const baseline = platformBase * audienceMomentum * liveScale;
  const expectedReach = Math.max(
    1,
    Math.round(
      baseline *
        formatFactor *
        nicheFit *
        equipmentMult *
        saturation *
        timingFactor *
        trendMult *
        energyFactor,
    ),
  );

  // Marginal signed impact estimates for Top-3 explainability
  factorImpacts.niche_fit = Math.round(expectedReach * (1 - 1 / nicheFit));
  factorImpacts.platform_format = Math.round(expectedReach * (1 - 1 / Math.max(0.1, formatFactor)));
  factorImpacts.equipment_quality = Math.round(expectedReach * (1 - 1 / equipmentMult));
  factorImpacts.saturation = Math.round(expectedReach * (1 - 1 / saturation));
  factorImpacts.trend_knowledge = Math.round(expectedReach * (1 - 1 / trendMult));
  factorImpacts.timing = Math.round(expectedReach * (1 - 1 / timingFactor));
  factorImpacts.burnout = Math.round(expectedReach * (1 - 1 / energyFactor));

  const cluster = state.nicheId
    ? contentConfig.clusters.find((c) => c.id === state.nicheId)
    : undefined;
  const loyaltyBonus = cluster ? 0.85 + cluster.loyalty * 0.3 : 0.82;
  const trustBonus = 0.78 + state.resources.trust / 250;
  const expectedFollowers = Math.max(
    1,
    Math.round(expectedReach * FOLLOWER_CONVERSION[plan.action] * loyaltyBonus * trustBonus),
  );
  const expectedIncome =
    plan.action === 'live' && !liveUnlocked
      ? Math.min(5, Math.round(expectedReach * 0.05))
      : Math.max(1, Math.round(expectedReach * INCOME_PER_REACH[plan.action]));

  let risk: RiskLevel = 'low';
  if (
    plan.action === 'live' &&
    (!liveUnlocked || energyBefore < energyCost || equipment.level === 0)
  ) {
    risk = 'high';
  } else if (
    plan.action === 'live' ||
    saturation <= 0.85 ||
    energyBefore < energyCost ||
    formatFactor < 0.8
  ) {
    risk = 'medium';
  }

  const burnoutDelta =
    energyBefore < energyCost
      ? 6 + energyCost * 0.14
      : energyCost * 0.1 + (isNight ? 2 : 0) + (plan.action === 'live' ? 1.5 : 0);
  const trustDelta = plan.action === 'live' && !liveUnlocked ? -1 : plan.action === 'long' ? 1 : 0;

  return {
    expectedReach,
    expectedFollowers,
    expectedIncome,
    energyDelta: -Math.min(energyBefore, energyCost),
    trendDelta: plan.action === 'short' || plan.action === 'long' ? -Math.min(trendBefore, 1) : 0,
    trustDelta,
    burnoutDelta,
    risk,
    formatFactor,
    nicheFit,
    saturation,
    warnings,
    factorImpacts,
  };
}

/**
 * Returns deterministic reach/follower/income/risk preview for a single planned slot.
 */
export function previewSlot(state: Phase0State, slotIndex: number): SlotPreview {
  let simEnergy = state.resources.energy;
  let simBurnout = state.resources.burnout;
  let simTrend = state.resources.trendKnowledge;
  let simRecent = [...state.recentActions];

  let targetCalc: SlotCalculation | null = null;
  const targetPlan = state.currentPlan[slotIndex]!;

  for (let i = 0; i <= slotIndex; i += 1) {
    const plan = state.currentPlan[i]!;
    const calc = evaluateSlot(state, i, plan, simEnergy, simBurnout, simTrend, simRecent);
    if (i === slotIndex) {
      targetCalc = calc;
    } else {
      simEnergy = Math.max(0, Math.min(state.resources.maxEnergy, simEnergy + calc.energyDelta));
      simBurnout = Math.max(0, Math.min(100, simBurnout + calc.burnoutDelta));
      simTrend = Math.max(0, simTrend + calc.trendDelta);
      if (plan.action === 'pause') {
        simRecent = simRecent.slice(0, Math.max(0, simRecent.length - 2));
      } else {
        simRecent = [...simRecent, plan.action];
      }
    }
  }

  const calc = targetCalc!;
  const minReach = Math.floor(calc.expectedReach * 0.9);
  const maxReach = Math.ceil(calc.expectedReach * 1.1);

  return {
    slotIndex,
    action: targetPlan.action,
    platformId: targetPlan.platformId,
    expectedReach: calc.expectedReach,
    minReach,
    maxReach,
    expectedFollowers: calc.expectedFollowers,
    expectedIncome: calc.expectedIncome,
    energyDelta: calc.energyDelta,
    trendDelta: calc.trendDelta,
    risk: calc.risk,
    formatFactor: calc.formatFactor,
    nicheFit: calc.nicheFit,
    saturation: calc.saturation,
    warnings: calc.warnings,
  };
}

export function previewAllSlots(state: Phase0State): SlotPreview[] {
  return state.currentPlan.map((_plan, index) => previewSlot(state, index));
}

function buildTopFactors(totals: Record<FactorId, number>): FactorExplanation[] {
  const entries = (Object.entries(totals) as Array<[FactorId, number]>)
    .map(([id, impact]) => ({ id, impact }))
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  const picked = entries.slice(0, 3);
  return picked.map(({ id, impact }) => {
    const direction: 'positive' | 'negative' = impact >= 0 ? 'positive' : 'negative';
    return {
      id,
      direction,
      impact,
      labelKey: `factor.${id}.label`,
      descriptionKey: direction === 'positive' ? `factor.${id}.pos` : `factor.${id}.neg`,
    };
  });
}

function pickMotivationTip(state: Phase0State): {
  motivationKey: DayReport['motivationKey'];
  motivationEquipmentKey?: string;
} {
  if (getMilestones(state).readyToGraduate) {
    return { motivationKey: 'motivation.graduate' };
  }
  if (!state.nicheId) {
    return { motivationKey: 'motivation.pickNiche' };
  }
  const nextEquip = getNextEquipment(state);
  if (nextEquip && state.resources.money >= nextEquip.cost) {
    return { motivationKey: 'motivation.buyUpgrade', motivationEquipmentKey: nextEquip.nameKey };
  }
  if (
    state.resources.energy < 40 ||
    state.resources.burnout >= balancingConfig.phase0.initialResources.burnoutThreshold
  ) {
    return { motivationKey: 'motivation.recoverEnergy' };
  }
  const lastContent = state.recentActions.filter(isContentAction).slice(-4);
  if (lastContent.length >= 3 && new Set(lastContent).size === 1) {
    return { motivationKey: 'motivation.mixFormats' };
  }
  if (state.resources.trendKnowledge >= 3) {
    return { motivationKey: 'motivation.useTrend' };
  }
  return { motivationKey: 'motivation.keepMomentum' };
}

/**
 * Pure state update helpers (return new state objects for clean Svelte 5 reactivity).
 */
export function setSlotAction(
  state: Phase0State,
  slotIndex: number,
  action: Phase0ActionId,
): Phase0State {
  if (slotIndex < 0 || slotIndex >= state.currentPlan.length) return state;
  const currentPlan = state.currentPlan.map((slot, index) =>
    index === slotIndex ? { ...slot, action } : slot,
  );
  return { ...state, currentPlan };
}

export function setSlotPlatform(
  state: Phase0State,
  slotIndex: number,
  platformId: PlatformId,
): Phase0State {
  if (slotIndex < 0 || slotIndex >= state.currentPlan.length) return state;
  const currentPlan = state.currentPlan.map((slot, index) =>
    index === slotIndex ? { ...slot, platformId } : slot,
  );
  return { ...state, currentPlan };
}

export function copyPreviousPlan(state: Phase0State): Phase0State {
  if (!state.previousPlan) return state;
  return {
    ...state,
    currentPlan: state.previousPlan.map((slot) => ({ ...slot })),
  };
}

export function selectNiche(state: Phase0State, clusterId: string): Phase0State {
  const valid = getStarterClusters().some((c) => c.id === clusterId);
  if (!valid || state.nicheId === clusterId) return state;
  const switched = state.nicheId !== null && state.completedDays > 0;
  return {
    ...state,
    nicheId: clusterId,
    nicheSwitchPenaltyDays: switched ? 1 : state.nicheSwitchPenaltyDays,
  };
}

export function upgradeEquipment(state: Phase0State): Phase0State {
  const next = getNextEquipment(state);
  if (!next || state.resources.money < next.cost) return state;
  return {
    ...state,
    equipmentLevel: next.level,
    resources: {
      ...state.resources,
      money: state.resources.money - next.cost,
    },
  };
}

export function enterWgHouse(state: Phase0State): Phase0State {
  if (!getMilestones(state).readyToGraduate) return state;
  return {
    ...state,
    inWgHouse: true,
    time: { ...state.time, phase: 1 },
  };
}

/**
 * Simulates all 4 planned slots for the current day deterministically and advances to the next day.
 */
export function simulateDay(state: Phase0State): Phase0State {
  const rng = createSeededRng(state.seed, state.rngStep);
  let rngStep = state.rngStep;

  let energy = state.resources.energy;
  let burnout = state.resources.burnout;
  let trust = state.resources.trust;
  let trendKnowledge = state.resources.trendKnowledge;
  let money = state.resources.money;
  let followers = state.followers;
  const platformFollowers: Record<PlatformId, number> = { ...state.platformFollowers };
  let recentActions = [...state.recentActions];

  let totalReach = 0;
  let totalFollowersGained = 0;
  let totalIncome = 0;
  let totalEnergyDelta = 0;
  let totalTrustDelta = 0;
  let totalBurnoutDelta = 0;
  let totalTrendDelta = 0;
  const liveViewerSamples: number[] = [];

  const factorTotals: Record<FactorId, number> = {
    niche_fit: 0,
    platform_format: 0,
    equipment_quality: 0,
    saturation: 0,
    trend_knowledge: 0,
    timing: 0,
    burnout: 0,
  };

  const slots: SlotOutcome[] = [];

  // Track daily engagement and content status for multiplier
  let dailyHasEngagement = false;
  let dailyHasContent = false;

  for (let i = 0; i < state.currentPlan.length; i += 1) {
    const plan = state.currentPlan[i]!;
    const calc = evaluateSlot(state, i, plan, energy, burnout, trendKnowledge, recentActions);
    const randomMult = isContentAction(plan.action) ? 0.9 + rng.random() * 0.2 : 1.0;
    if (isContentAction(plan.action)) rngStep += 1;

    const reach = isContentAction(plan.action)
      ? Math.max(1, Math.round(calc.expectedReach * randomMult))
      : 0;
    const followersGained = isContentAction(plan.action)
      ? Math.max(1, Math.round(calc.expectedFollowers * randomMult))
      : 0;
    const income = isContentAction(plan.action) ? Math.round(calc.expectedIncome * randomMult) : 0;

    let liveViewers: number | null = null;
    if (plan.action === 'live') {
      const liveUnlocked = platformFollowers[plan.platformId] >= getLiveThreshold(plan.platformId);
      const rawViewers = liveUnlocked
        ? Math.max(3, Math.round(reach * 0.08))
        : Math.max(
            state.initialViewers,
            Math.min(12, Math.round(state.initialViewers + Math.sqrt(followers) / 4)),
          );
      liveViewers = rawViewers;
      liveViewerSamples.push(rawViewers);
    }

    energy = Math.max(0, Math.min(state.resources.maxEnergy, energy + calc.energyDelta));
    burnout = Math.max(0, Math.min(100, burnout + calc.burnoutDelta));
    trust = Math.max(0, Math.min(100, trust + calc.trustDelta));
    trendKnowledge = Math.max(0, trendKnowledge + calc.trendDelta);
    money += income;
    followers += followersGained;
    if (isContentAction(plan.action)) {
      platformFollowers[plan.platformId] += followersGained;
      recentActions = [...recentActions, plan.action];
      dailyHasContent = true;
    } else if (plan.action === 'pause') {
      recentActions = recentActions.slice(0, Math.max(0, recentActions.length - 2));
    } else if (plan.action === 'engage') {
      dailyHasEngagement = true;
      // Engagement does not directly add followers; multiplier applied below
    }

    totalReach += reach;
    totalFollowersGained += followersGained;
    totalIncome += income;
    totalEnergyDelta += calc.energyDelta;
    totalTrustDelta += calc.trustDelta;
    totalBurnoutDelta += calc.burnoutDelta;
    totalTrendDelta += calc.trendDelta;

    for (const [key, val] of Object.entries(calc.factorImpacts) as Array<[FactorId, number]>) {
      factorTotals[key] += val;
    }

    slots.push({
      slotIndex: i,
      action: plan.action,
      platformId: plan.platformId,
      reach,
      followersGained,
      income,
      energyDelta: calc.energyDelta,
      trendDelta: calc.trendDelta,
      trustDelta: calc.trustDelta,
      burnoutDelta: calc.burnoutDelta,
      liveViewers,
      warnings: calc.warnings,
    });
  }

  // Engagement multiplier: interacting with other creators' content boosts
  // algorithm visibility, amplifying follower gain from your own content
  const ENGAGEMENT_MULTIPLIER = 2.5; // 2.5x when engagement + content same day
  if (dailyHasEngagement && dailyHasContent) {
    totalFollowersGained = Math.round(totalFollowersGained * ENGAGEMENT_MULTIPLIER);
  }

  // Overnight recovery between days
  const overnightEnergy = Math.min(state.resources.maxEnergy - energy, 18);
  energy += overnightEnergy;
  burnout = Math.max(0, Math.round((burnout - 3) * 10) / 10);

  const avgViewers =
    liveViewerSamples.length > 0
      ? Math.round(liveViewerSamples.reduce((a, b) => a + b, 0) / liveViewerSamples.length)
      : Math.max(
          state.initialViewers,
          Math.round(state.avgViewers * 0.65 + (totalReach / 4) * 0.08),
        );

  const nextCompletedDays = state.completedDays + 1;
  const nextDayInWeek = state.time.day >= PHASE0_DAYS_PER_WEEK ? 1 : state.time.day + 1;
  const nextWeek = state.time.day >= PHASE0_DAYS_PER_WEEK ? state.time.week + 1 : state.time.week;

  const updatedStateBase: Phase0State = {
    ...state,
    rngStep,
    completedDays: nextCompletedDays,
    time: {
      week: nextWeek,
      day: nextDayInWeek,
      slot: 0,
      phase: state.time.phase,
    },
    followers,
    avgViewers,
    platformFollowers,
    resources: {
      ...state.resources,
      money,
      energy: Math.round(energy),
      trust: Math.round(trust),
      burnout,
      trendKnowledge,
    },
    nicheSwitchPenaltyDays: Math.max(0, state.nicheSwitchPenaltyDays - 1),
    recentActions: recentActions.slice(-12),
    previousPlan: state.currentPlan.map((slot) => ({ ...slot })),
  };

  const { motivationKey, motivationEquipmentKey } = pickMotivationTip(updatedStateBase);
  const newsKey = NEWS_KEYS[(nextCompletedDays - 1) % NEWS_KEYS.length]!;

  const report: DayReport = {
    dayNumber: nextCompletedDays,
    week: state.time.week,
    day: state.time.day,
    slots,
    totalReach,
    followersGained: totalFollowersGained,
    followersAfter: followers,
    avgViewersAfter: avgViewers,
    income: totalIncome,
    energyDelta: Math.round(totalEnergyDelta + overnightEnergy),
    trustDelta: totalTrustDelta,
    burnoutDelta: Math.round(totalBurnoutDelta * 10) / 10,
    trendDelta: totalTrendDelta,
    topFactors: buildTopFactors(factorTotals),
    newsKey,
    motivationKey,
    motivationEquipmentKey,
  };

  return {
    ...updatedStateBase,
    history: [...state.history, report],
  };
}

/**
 * Computes a rolling weekly overview from the most recent up to 7 simulated days.
 */
export function getWeekSummary(state: Phase0State): WeekSummary {
  const recentReports = state.history.slice(-PHASE0_DAYS_PER_WEEK);
  let totalReach = 0;
  let totalFollowersGained = 0;
  let totalIncome = 0;
  let bestDayNumber: number | null = null;
  let bestDayReach = 0;

  for (const report of recentReports) {
    totalReach += report.totalReach;
    totalFollowersGained += report.followersGained;
    totalIncome += report.income;
    if (bestDayNumber === null || report.totalReach > bestDayReach) {
      bestDayNumber = report.dayNumber;
      bestDayReach = report.totalReach;
    }
  }

  const week = recentReports.length > 0 ? recentReports[recentReports.length - 1]!.week : 1;

  return {
    week,
    daysPlayed: recentReports.length,
    totalReach,
    totalFollowersGained,
    totalIncome,
    bestDayNumber,
    bestDayReach,
    recentReports,
  };
}
