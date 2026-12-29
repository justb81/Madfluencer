// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

/**
 * Deterministic, UI- and DOM-free simulation core (see `docs/architecture.md` §5.4).
 *
 * Modules added here (starting with Issue #7: seeded PRNG, time model, and resources)
 * must not import Svelte, SvelteKit runtime helpers, UI/state modules, or browser/DOM APIs.
 * ESLint enforces this boundary for `src/lib/core/**`.
 */

// ---------- Seeded PRNG (XorShift128+) ----------
// A fast, deterministic, 64-bit PRNG that is seed-based so runs are reproducible.
// Uses two 64-bit state words; output is a [0,1) floating-point number.
class XorShift128Plus {
  /** @internal */ private s0: number;
  /** @internal */ private s1: number;

  constructor(seed: number) {
    // Derive two 64-bit state words from the seed.
    // We use a simple mixing function to ensure even simple seeds produce
    // sufficiently different sequences.
    const seed0 = (seed * 1664525 + 1013904223) >>> 0; // LCG low 32 bits
    const seed1 = (seed0 * 1664525 + 1013904223) >>> 0; // LCG high 32 bits
    this.s0 = seed0 | (seed1 << 15) | 1; // ensure non-zero
    this.s1 = (seed1 << 15) | 1; // ensure non-zero
  }

  /** Returns a random float in [0, 1). */
  random(): number {
    // XorShift128+ step
    const result = this.s0;
    // s0 = s1;
    this.s0 = this.s1;
    // s1 ^= s1 << 23; s1 ^= s1 >>> 17; s1 ^= s1 << 25;
    this.s1 ^= this.s1 << 23;
    this.s1 ^= this.s1 >>> 17;
    this.s1 ^= this.s1 << 25;

    return (result & 0xffffff) / 0x1000000; // [0, 1) with 24-bit resolution
  }

  /** Returns a random integer in [min, max] inclusive. */
  integer(min: number, max: number): number {
    return Math.floor(this.random() * (max - min + 1)) + min;
  }
}

// Export a factory so tests can create seeded instances
export function createRng(seed: number): XorShift128Plus {
  return new XorShift128Plus(seed);
}

// Export the class for direct use
export { XorShift128Plus };

// Export simulation runner (Issue #11: headless balancing tests)
export {
  createBalancedStrategy,
  createControversySpamStrategy,
  createDurationLiveStrategy,
  createNicheSaturationStrategy,
  createDurationReactionStrategy,
  runHeadlessSimulation,
  type StrategyConfig,
} from './simulation.js';

// ---------- Time model ----------
/**
 * Represents a point in the game's time system.
 * Days are 1-indexed within a week; weeks are 1-indexed within a phase.
 */
export type GameTime = {
  /** Week number within the current phase (1-based) */
  week: number;
  /** Day number within the current week (1 = Monday, 4 = Thursday) */
  day: number;
  /** Time slot within the day (0=Morning, 1=Day, 2=Evening, 3=Night) */
  slot: number;
  /** Phase number (0=Garage/Phase 0, 1=Monetization/Phase 1, etc.) */
  phase: number;
};

/**
 * Advances the game time by one slot.
 * Wraps around day/week/phase as needed.
 */
/** Number of time slots in a single game day (Morning, Day, Evening, Night). */
const SLOTS_PER_DAY = 4;

export function advanceTime(time: GameTime): GameTime {
  let { week, day, slot } = time;
  const phase = time.phase;

  slot += 1;
  if (slot >= SLOTS_PER_DAY) {
    slot = 0;
    day += 1;
    if (day > 4) {
      day = 1;
      week += 1;
    }
  }

  return { week, day, slot, phase };
}

/**
 * Advances time by one full day (`SLOTS_PER_DAY` slots).
 */
export function advanceDay(time: GameTime): GameTime {
  let result = time;
  for (let i = 0; i < SLOTS_PER_DAY; i += 1) {
    result = advanceTime(result);
  }
  return result;
}

/**
 * Creates initial game time at the start of Phase 0.
 */
export function createInitialTime(): GameTime {
  return { week: 1, day: 1, slot: 0, phase: 0 };
}

// ---------- Resource model ----------
export type Resources = {
  money: number;
  energy: number;
  maxEnergy: number;
  trust: number;
  brandReputation: number;
  trendKnowledge: number;
  burnout: number;
};

/**
 * Initial resources at the start of Phase 0.
 */
export function initialResources(): Resources {
  return {
    money: 250,
    energy: 100,
    maxEnergy: 100,
    trust: 50,
    brandReputation: 10,
    trendKnowledge: 0,
    burnout: 0,
  };
}

/**
 * Consumes energy for an action. Returns true if successful, false if not enough energy.
 */
export function consumeEnergy(
  resources: Resources,
  cost: number,
): { resources: Resources; success: boolean } {
  if (resources.energy >= cost) {
    resources.energy -= cost;
    resources.burnout += cost * 0.1; // small burnout per energy spent
    return { resources, success: true };
  }
  // Not enough energy - still apply small burnout from attempted action
  resources.burnout += 5;
  return { resources, success: false };
}

/**
 * Restores energy over time (e.g., between weeks).
 */
export function restoreEnergy(resources: Resources, amount: number, maxEnergy: number): Resources {
  resources.energy = Math.min(maxEnergy, resources.energy + amount);
  // Resting reduces burnout slightly
  if (amount > 0) {
    resources.burnout = Math.max(0, resources.burnout - 2);
  }
  return resources;
}

/**
 * Gain money from platform payouts, deals, etc.
 */
export function gainMoney(resources: Resources, amount: number, rng: XorShift128Plus): Resources {
  resources.money += Math.round(amount * (1 + rng.random() * 0.1)); // small variance
  return resources;
}

/**
 * Gain trust (e.g., from good content, honest labeling).
 */
export function gainTrust(resources: Resources, amount: number): Resources {
  resources.trust = Math.min(100, resources.trust + amount);
  return resources;
}

/**
 * Gain brand reputation.
 */
export function gainBrandReputation(resources: Resources, amount: number): Resources {
  resources.brandReputation = Math.min(100, resources.brandReputation + amount);
  return resources;
}

/**
 * Gain trend knowledge (e.g., from observing trends).
 */
export function gainTrendKnowledge(resources: Resources, amount: number): Resources {
  resources.trendKnowledge += amount;
  return resources;
}

/**
 * Apply burnout if energy is depleted.
 */
export function applyBurnout(resources: Resources): Resources {
  if (resources.energy <= 0) {
    resources.burnout = Math.min(100, resources.burnout + 10);
    resources.energy = Math.max(0, resources.energy - 5);
  }
  return resources;
}

// ---------- Reach model (simplified from GDD §6.2) ----------
/**
 * Format factor lookup - maps platform + format to a multiplier.
 * Derived from platforms.json configuration.
 */
export type FormatFactor = {
  short: number;
  long: number;
  live: number;
  text: number;
};

/**
 * Calculates expected reach for content with given tags and format on a platform.
 * Simplified version of the formula from GDD §6.2:
 * R(i,c,p) = Basisreichweite(Kanal,p) × Größe(c) × fit(i,c) × Formatfaktor(p,Format(i)) × Qualität(i) × Sättigung(i) × Zufall(Seed)
 *
 * The base reach is looked up per platform `p` from `baseReachByPlatform`; the
 * format factor is passed in (callers compute it via `getFormatFactor`).
 */
export function calculateReach(
  // Basisreichweite per platform (from balancing config)
  baseReachByPlatform: Record<string, number>,
  // Platform id `p` the content is published on — base reach is looked up per platform
  platformId: string,
  // Cluster size (number of potential viewers)
  clusterSize: number,
  // Tag fit score [0, 1] - weighted match between content tags and cluster interests
  tagFit: number,
  // Format factor for this platform/content
  formatFactor: number,
  // Quality modifier [0, 1] based on equipment, skills, etc.
  quality: number,
  // Saturation modifier [0, 1] - decreases with repetition
  saturation: number,
  // Random seed-based factor [0.9, 1.1]
  rng: XorShift128Plus,
): number {
  const randomFactor = 0.9 + rng.random() * 0.2; // [0.9, 1.1]
  const fit = Math.max(0, Math.min(1, tagFit));
  const qualityClamped = Math.max(0, Math.min(1, quality));
  const sat = Math.max(0, Math.min(1, saturation));

  // R = base × cluster_size × fit × format_factor × quality × saturation × random
  const base = baseReachByPlatform[platformId] ?? 0;
  const reach = base * clusterSize * fit * formatFactor * qualityClamped * sat * randomFactor;

  return Math.floor(reach);
}

/**
 * Calculates expected reach and returns the top-3 influencing factors for explainability.
 * Returns an object with the reach value and the top 3 factors as {name, value} pairs.
 * The factors are sorted by their contribution to the reach calculation in descending order.
 */
export function calculateReachWithFactors(
  // Basisreichweite per platform (from balancing config)
  baseReachByPlatform: Record<string, number>,
  // Platform id `p` the content is published on — base reach is looked up per platform
  platformId: string,
  // Cluster size (number of potential viewers)
  clusterSize: number,
  // Tag fit score [0, 1] - weighted match between content tags and cluster interests
  tagFit: number,
  // Format factor for this platform/content
  formatFactor: number,
  // Quality modifier [0, 1] based on equipment, skills, etc.
  quality: number,
  // Saturation modifier [0, 1] - decreases with repetition
  saturation: number,
  // Random seed-based factor [0.9, 1.1]
  rng: XorShift128Plus,
): { reach: number; factors: Array<{ name: string; value: number; contribution: number }> } {
  const randomFactor = 0.9 + rng.random() * 0.2; // [0.9, 1.1]
  const fit = Math.max(0, Math.min(1, tagFit));
  const qualityClamped = Math.max(0, Math.min(1, quality));
  const sat = Math.max(0, Math.min(1, saturation));

  // Base contribution components (before random)
  const base = baseReachByPlatform[platformId] ?? 0;

  // Calculate raw contributions (partial product without random)
  // Each component's "marginal" contribution is computed as:
  // - fit contribution: base * clusterSize * formatFactor * quality * saturation * randomFactor / fit (if fit > 0)
  // But simpler: compute each factor's standalone effect by varying it

  // Reach with all factors
  const reachAll = Math.floor(
    base * clusterSize * fit * formatFactor * qualityClamped * sat * randomFactor,
  );

  // Reach with fit = 0 (remove fit influence)
  const reachNoFit = Math.floor(
    base * clusterSize * 0 * formatFactor * qualityClamped * sat * randomFactor,
  );

  // Reach with formatFactor = 0 (remove format influence)
  const reachNoFormat = Math.floor(
    base * clusterSize * fit * 0 * qualityClamped * sat * randomFactor,
  );

  // Reach with quality = 0 (remove quality influence)
  const reachNoQuality = Math.floor(
    base * clusterSize * fit * formatFactor * 0 * sat * randomFactor,
  );

  // Reach with saturation = 0 (remove saturation influence)
  const reachNoSat = Math.floor(
    base * clusterSize * fit * formatFactor * qualityClamped * 0 * randomFactor,
  );

  // Compute marginal contributions
  const fitContribution = reachAll - reachNoFit;
  const formatContribution = reachAll - reachNoFormat;
  const qualityContribution = reachAll - reachNoQuality;
  const saturationContribution = reachAll - reachNoSat;

  // Build factor records with names and relative contributions
  const factors = [
    { name: 'Tag-Fit', value: fit, contribution: fitContribution },
    { name: 'Format-Faktor', value: formatFactor, contribution: formatContribution },
    { name: 'Qualität', value: quality, contribution: qualityContribution },
    { name: 'Sättigung', value: sat, contribution: saturationContribution },
  ];

  // Sort by contribution descending and take top 3
  factors.sort((a, b) => b.contribution - a.contribution);
  // Also include cluster size as a factor (always important)
  const clusterContribution =
    reachAll - Math.floor(base * 0 * fit * formatFactor * qualityClamped * sat * randomFactor);
  const clusterFactor = {
    name: 'Cluster-Größe',
    value: clusterSize,
    contribution: clusterContribution,
  };

  // Re-sort with cluster included, take top 3
  const allFactors = [clusterFactor, ...factors];
  allFactors.sort((a, b) => b.contribution - a.contribution);
  const finalTop3 = allFactors.slice(0, 3);

  return { reach: reachAll, factors: finalTop3 };
}

/**
 * Gets the format factor for a given platform and format key.
 */
export function getFormatFactor(
  platformId: string,
  format: 'short' | 'long' | 'live' | 'text',
  platformsConfig: readonly {
    id: string;
    formats: Record<'short' | 'long' | 'live' | 'text', number>;
  }[],
): number {
  const platform = platformsConfig.find((p) => p.id === platformId);
  if (!platform) return 0;
  const factor = platform.formats[format];
  return typeof factor === 'number' ? factor : 0;
}

// ---------- Event types ----------
/**
 * Base event type for all simulation events.
 * Events drive the weekly simulation forward and create emergent gameplay.
 */
export type Event = {
  /** Unique identifier */
  id: string;
  /** Human-readable title key (i18n) */
  titleKey: string;
  /** Description text key (i18n) */
  descriptionKey: string;
  /** Weight/determines frequency (higher = more common) */
  weight: number;
  /** Phase in which this event type can occur */
  phase: number;
  /** Whether this event is currently active */
  active: boolean;
};

/**
 * Event result after resolution, affecting resources, reputation, etc.
 */
export type EventResult = {
  /** Resources change */
  resources?: Partial<Resources>;
  /** Reputation changes */
  trustChange?: number;
  brandReputationChange?: number;
  trendKnowledgeChange?: number;
  /** Narrative effects */
  audienceEffect?: 'positive' | 'negative' | 'neutral';
  /** Energy cost */
  energyCost?: number;
};

/**
 * A resolved event instance with its specific outcomes.
 */
export type ResolvedEvent = {
  /** Event definition */
  definition: Event;
  /** Random seed used for this resolution */
  seed: number;
  /** Result of the event */
  result: EventResult;
};

// ---------- Default platform reach values (from balancing.json) ----------
/**
 * Default base reach values per platform, matching balancing.json.
 * Used when no specific config is provided.
 */
export const defaultBaseReach: Record<string, number> = {
  cliprush: 120,
  deepview: 80,
  livenest: 40,
  posegram: 60,
};
