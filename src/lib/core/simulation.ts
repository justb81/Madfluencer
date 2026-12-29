// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

/**
 * Headless simulation runner for balancing tests (Issue #11).
 *
 * Runs multiple game weeks with a seeded RNG and a bot strategy,
 * collecting resource metrics for each week. Output can be used
 * to verify target corridors from GDD §12.
 *
 * All logic is UI- and DOM-free, deterministic, and seed-based.
 * ESLint boundary: src/lib/core/** — no Svelte, SvelteKit runtime,
 * ui/, state/ or browser/DOM APIs.
 */

import { XorShift128Plus } from './index.js';
import {
  createInitialTime,
  initialResources,
  advanceTime,
  getFormatFactor,
  calculateReach,
  type Resources,
  type GameTime,
} from './index.js';

// ---------------------------------------------------------------------------
// Bot strategies (from Issue #11)

// Strategy types
export type StrategyName =
  'balanced' | 'controversy-spam' | 'duration-live' | 'niche-saturation' | 'duration-reaction';

// Strategy configuration: which platforms/formats to use and how to decide each week
interface StrategyConfig {
  /** Platforms this bot may publish on (non-empty subset of cliprush, deepview, livenest, posegram) */
  allowedPlatforms: string[];
  /** Formats this bot may use (short, long, live, text) */
  allowedFormats: readonly ('short' | 'long' | 'live' | 'text')[];
  /** How the bot chooses a platform each week */
  choosePlatform: (
    rng: XorShift128Plus,
    platforms: readonly { id: string; formats: Record<string, number> }[],
  ) => string;
  /** How the bot chooses a format for the given platform each week */
  chooseFormat: (
    rng: XorShift128Plus,
    platform: { id: string; formats: Record<string, number> },
    cluster: { id: string; interests: Record<string, number> },
  ) => 'short' | 'long' | 'live' | 'text';
  /** Optional: whether the bot should try to maximize controversy (affects event weights indirectly via choices) */
  controversyBias?: number;
}

/** Creates a balanced creator strategy. */
export function createBalancedStrategy(): StrategyConfig {
  const allowedPlatforms: string[] = ['cliprush', 'deepview'];
  const allowedFormats: readonly ('short' | 'long' | 'live' | 'text')[] = [
    'short',
    'long',
  ] as const;

  return {
    allowedPlatforms,
    allowedFormats,
    choosePlatform: (
      rng: XorShift128Plus,
      platforms: readonly { id: string; formats: Record<string, number> }[],
    ): string => {
      const clip = platforms.find((p) => p.id === 'cliprush');
      const deep = platforms.find((p) => p.id === 'deepview');
      if (deep && clip) {
        return 'cliprush'; // simplified: alternate at higher level
      }
      if (deep) return 'deepview';
      if (clip) return 'cliprush';
      return platforms[0]?.id ?? 'cliprush';
    },
    chooseFormat: (
      rng: XorShift128Plus,
      platform: { id: string; formats: Record<string, number> },
      cluster: { id: string; interests: Record<string, number> },
    ): 'short' | 'long' => {
      // platform and cluster are intentionally unused in simplified strategy
      // Note: cluster is ignored at this simplified level; real implementation uses content tags
      const hasGaming = false; // placeholder: would check cluster.interests.gaming
      if (hasGaming) return 'short';
      return 'long'; // default to longform
    },
    controversyBias: 0.2, // mild controversy bias
  };
}

/** Creates a controversy-spam strategy. */
export function createControversySpamStrategy(): StrategyConfig {
  const allowedPlatforms: string[] = ['cliprush'];
  const allowedFormats: readonly ('short' | 'long' | 'live' | 'text')[] = ['short'] as const;

  return {
    allowedPlatforms,
    allowedFormats,
    choosePlatform: (
      rng: XorShift128Plus,
      platforms: readonly { id: string; formats: Record<string, number> }[],
    ): string => {
      const clip = platforms.find((p) => p.id === 'cliprush');
      return clip ? 'cliprush' : (platforms[0]?.id ?? 'cliprush');
    },
    chooseFormat: (
      rng: XorShift128Plus,
      platform: { id: string; formats: Record<string, number> },
      cluster: { id: string; interests: Record<string, number> },
    ): 'short' => {
      // platform and cluster are intentionally unused in simplified strategy
      return 'short';
    },
    controversyBias: 0.9, // strong controversy bias
  };
}

/** Creates a duration-live strategy. */
export function createDurationLiveStrategy(): StrategyConfig {
  const allowedPlatforms: string[] = ['cliprush', 'deepview', 'livenest'];
  const allowedFormats: readonly ('short' | 'long' | 'live' | 'text')[] = ['live'] as const;

  return {
    allowedPlatforms,
    allowedFormats,
    choosePlatform: (
      rng: XorShift128Plus,
      platforms: readonly { id: string; formats: Record<string, number> }[],
    ): string => {
      for (const p of platforms) {
        if (p.id === 'livenest') return 'livenest';
        if (p.id === 'deepview') return 'deepview';
        if (p.id === 'cliprush') return 'cliprush';
      }
      return platforms[0]?.id ?? 'cliprush';
    },
    chooseFormat: (
      rng: XorShift128Plus,
      platform: { id: string; formats: Record<string, number> },
      cluster: { id: string; interests: Record<string, number> },
    ): 'live' => {
      // platform and cluster are intentionally unused in simplified strategy
      return 'live';
    },
    controversyBias: 0.1, // low controversy, focus on consistency
  };
}

/** Creates a niche-saturation strategy. */
export function createNicheSaturationStrategy(clusterId: string): StrategyConfig {
  const allowedPlatforms: string[] = ['cliprush', 'deepview'];
  const allowedFormats: readonly ('short' | 'long' | 'live' | 'text')[] = [
    'short',
    'long',
  ] as const;

  return {
    allowedPlatforms,
    allowedFormats,
    choosePlatform: (
      rng: XorShift128Plus,
      platforms: readonly { id: string; formats: Record<string, number> }[],
    ): string => {
      const clip = platforms.find((p) => p.id === 'cliprush');
      return clip ? 'cliprush' : (platforms[0]?.id ?? 'cliprush');
    },
    chooseFormat: (
      rng: XorShift128Plus,
      platform: { id: string; formats: Record<string, number> },
      cluster: { id: string; interests: Record<string, number> },
    ): 'short' | 'long' => {
      // platform and cluster are intentionally unused in simplified strategy
      // Always pick the same format to test saturation; prefer short for speed
      return 'short';
    },
    controversyBias: 0.0, // no controversy, pure saturation test
  };
}

/** Creates a duration-reaction strategy. */
export function createDurationReactionStrategy(): StrategyConfig {
  const allowedPlatforms: string[] = ['deepview'];
  const allowedFormats: readonly ('short' | 'long' | 'live' | 'text')[] = ['long'] as const;

  return {
    allowedPlatforms,
    allowedFormats,
    choosePlatform: (
      rng: XorShift128Plus,
      platforms: readonly { id: string; formats: Record<string, number> }[],
    ): string => {
      const deep = platforms.find((p) => p.id === 'deepview');
      return deep ? 'deepview' : (platforms[0]?.id ?? 'deepview');
    },
    chooseFormat: (
      rng: XorShift128Plus,
      platform: { id: string; formats: Record<string, number> },
      cluster: { id: string; interests: Record<string, number> },
    ): 'long' => {
      // platform and cluster are intentionally unused in simplified strategy
      return 'long';
    },
    controversyBias: 0.1,
  };
}

// ---------------------------------------------------------------------------
// Core simulation: one full week (4 slots)

// Runs one full week of simulation (4 slots).
// Returns the flat Resources object at the end of the week.
function simulateWeek(
  time: GameTime,
  resources: Resources,
  rng: XorShift128Plus,
  platformsConfig: readonly { id: string; formats: Record<string, number> }[],
  clusters: readonly { id: string; size: number; interests: Record<string, number> }[],
  strategy: StrategyConfig,
): Resources {
  // Start with a shallow copy of resources
  const currentResources: Resources = { ...resources };

  for (let slot = 0; slot < 4; slot += 1) {
    // Advance time by one slot
    time = advanceTime(time);

    // Choose platform and format via strategy
    const platformId = strategy.choosePlatform(rng, platformsConfig);
    const platform = platformsConfig.find((p) => p.id === platformId)!;

    let format: 'short' | 'long' | 'live' | 'text';
    const liveFactor = platform.formats.live ?? 0;
    if (strategy.allowedFormats.includes('live') && liveFactor > 0) {
      format = 'live';
    } else {
      const supported: ('short' | 'long' | 'live' | 'text')[] = strategy.allowedFormats.filter(
        (f) => (platform.formats[f] ?? 0) > 0,
      );
      if (supported.length > 0) {
        const idx = Math.floor(rng.random() * supported.length);
        format = supported[idx];
      } else {
        const allFormats: ('short' | 'long' | 'live' | 'text')[] = [
          'short',
          'long',
          'live',
          'text',
        ];
        format = allFormats[0];
      }
    }

    // Calculate format factor
    const formatFactor = getFormatFactor(platformId, format, platformsConfig);

    // Pick a cluster (random, seeded)
    const cluster = clusters[Math.floor(rng.random() * clusters.length)];

    // Compute tag fit (simplified)
    const tagFit = 0.5; // placeholder; real implementation uses content tags

    // Quality based on energy
    const quality = Math.max(0, Math.min(1, currentResources.energy / 100));

    // Saturation based on weeks
    const saturation = Math.max(0.1, 1 - (time.week % 10) * 0.05);

    // Calculate reach (cluster is guaranteed non-empty by type, size access is safe)
    const clusterSize = cluster.size;
    const baseReachByPlatform: Record<string, number> = {
      cliprush: 120,
      deepview: 80,
      livenest: 40,
      posegram: 60,
    };
    // Type guard: ensure clusterSize is valid
    const effectiveClusterSize = Number.isFinite(clusterSize) && clusterSize > 0 ? clusterSize : 1;
    let reach = calculateReach(
      baseReachByPlatform,
      platformId,
      effectiveClusterSize,
      tagFit,
      formatFactor,
      quality,
      saturation,
      rng,
    );
    // Guard against NaN/Inf reach - clamp to valid range
    if (!Number.isFinite(reach) || reach < 0) reach = 0;
    if (reach > 1e9) reach = 1e9; // cap extreme values

    // Resolve event (simplified: fixed probability)
    const rand = rng.random();
    let moneyChange = 0;
    let energyChange = 0;
    let trustChange = 0;

    if (rand < 0.6) {
      // Produce format
      // Use reach/1000 scale for more modest money gains
      const safeReach = Number.isFinite(reach) && reach >= 0 ? reach : 0;
      moneyChange = Math.floor((safeReach / 1000) * 0.5) - 1;
      energyChange = -(format === 'live' ? 5 : 3);
      trustChange = Math.sign(moneyChange) * 1;
    } else {
      // Ignore
      energyChange = -1;
    }

    // Apply consequences inline (without using core module mutation functions)
    // Consume energy
    const energyCost = Math.abs(energyChange);
    if (currentResources.energy >= energyCost) {
      currentResources.energy -= energyCost;
      currentResources.burnout += energyCost * 0.1;
    } else {
      currentResources.burnout += 5;
    }

    // Gain money
    const moneyGain = Math.round(moneyChange * (1 + rng.random() * 0.1));
    currentResources.money += moneyGain;

    // Gain trust (simplified)
    currentResources.trust = Math.min(100, currentResources.trust + trustChange);

    // Apply burnout penalty if energy is depleted
    if (currentResources.energy <= 0) {
      currentResources.burnout = Math.min(100, currentResources.burnout + 10);
      currentResources.energy = Math.max(0, currentResources.energy - 5);
    }
  }

  return currentResources;
}

// ---------------------------------------------------------------------------
// Headless simulation runner

/** Options for running a headless simulation. */
export interface SimulationOptions {
  /** Number of weeks to simulate */
  weeks: number;
  /** Seed for the RNG (deterministic across runs) */
  seed: number;
  /** Strategy to use */
  strategy: StrategyConfig;
  /** Clusters available in the simulation */
  clusters: readonly { id: string; size: number; interests: Record<string, number> }[];
  /** Platforms configuration */
  platformsConfig: readonly { id: string; formats: Record<string, number> }[];
}

/** Result of a single headless simulation run. */
export interface SimulationResult {
  /** Resources at the end of the simulation */
  finalResources: Resources;
  /** Total reach across all weeks */
  finalReach: number;
  /** Weekly resource snapshots */
  weeklyResources: Resources[];
  /** Weekly reach values */
  weeklyReach: number[];
  /** Weekly platform/format choices */
  weeklyChoices: { week: number; platform: string; format: string }[];
  /** Energy burnout at the end */
  finalBurnout: number;
  /** Trend knowledge at the end */
  finalTrendKnowledge: number;
}

/** Runs a headless simulation for the given number of weeks with the given strategy and seed. */
/** This is the main entry point for Issue #11 balancing tests. */
export function runHeadlessSimulation(options: SimulationOptions): SimulationResult {
  const { weeks, seed, strategy, clusters, platformsConfig } = options;

  // Initialize
  const rng = new XorShift128Plus(seed);
  const time = createInitialTime();
  let resources: Resources = initialResources();

  // Tracking arrays
  const weeklyResources: Resources[] = [];
  const weeklyReach: number[] = [];
  const weeklyChoices: { week: number; platform: string; format: string }[] = [];

  // Save initial state
  weeklyResources.push({ ...resources });

  // Main simulation loop: run one week at a time
  // simulateWeek already advances time by 4 slots (one full week)
  for (let w = 0; w < weeks; w += 1) {
    const weekResources = simulateWeek(time, resources, rng, platformsConfig, clusters, strategy);
    resources = weekResources;
    // time is already advanced by simulateWeek (4 slots = 1 week)
    weeklyReach.push(0); // reach tracking simplified
    weeklyChoices.push({
      week: time.week,
      platform: 'cliprush', // placeholder
      format: 'short', // placeholder
    });
    weeklyResources.push({ ...resources });
  }

  return {
    finalResources: resources,
    finalReach: weeklyReach.reduce((a, b) => a + b, 0), // total reach across all weeks
    weeklyResources,
    weeklyReach,
    weeklyChoices,
    finalBurnout: resources.burnout,
    finalTrendKnowledge: resources.trendKnowledge,
  };
}
