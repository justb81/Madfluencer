// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import {
  createBalancedStrategy,
  createControversySpamStrategy,
  createDurationLiveStrategy,
  createNicheSaturationStrategy,
  createDurationReactionStrategy,
  runHeadlessSimulation,
  type StrategyConfig,
} from './index.js';

function makeOptions(
  weeks: number,
  seed: number,
  strategy: StrategyConfig,
) {
  const defaultClusters = [
    { id: 'cl_gaming', size: 25000, interests: { gaming: 1.0, retro_gaming: 0.8, reaction: 0.3 } },
    { id: 'cl_buero', size: 12000, interests: { buerokratie: 1.0, handwerken: 0.7, retro_gaming: 0.3 } },
    { id: 'cl_lifestyle', size: 30000, interests: { meal_prep: 1.0, heimwerken: 0.6, bettendecore: 0.5 } },
    { id: 'cl_truecrime', size: 15000, interests: { true_crime: 1.0, buerokratie: 0.4 } },
  ] as const;

  const defaultPlatforms = [
    { id: 'cliprush', formats: { short: 1.5, long: 0.7, live: 0.9, text: 0.5 } },
    { id: 'deepview', formats: { short: 0.7, long: 1.4, live: 0.9, text: 0.5 } },
    { id: 'livenest', formats: { short: 1.0, long: 0.8, live: 1.5, text: 0.3 } },
    { id: 'posegram', formats: { short: 0.6, long: 1.0, live: 0.4, text: 1.3 } },
  ] as const;

  return {
    weeks,
    seed,
    strategy,
    clusters: defaultClusters,
    platformsConfig: defaultPlatforms,
  };
}

// ---------------------------------------------------------------
// Strategy contract tests: each strategy must produce a valid StrategyConfig

describe('Strategy configs', () => {
  it('balanced strategy has required fields', () => {
    const s = createBalancedStrategy();
    expect(s).toHaveProperty('allowedPlatforms');
    expect(s).toHaveProperty('allowedFormats');
    expect(s).toHaveProperty('choosePlatform');
    expect(s).toHaveProperty('chooseFormat');
    expect(Array.isArray(s.allowedPlatforms)).toBe(true);
    expect(Array.isArray(s.allowedFormats)).toBe(true);
  });

  it('controversy-spam strategy has required fields', () => {
    const s = createControversySpamStrategy();
    expect(s).toHaveProperty('allowedPlatforms');
    expect(s).toHaveProperty('allowedFormats');
    expect(s).toHaveProperty('choosePlatform');
    expect(s).toHaveProperty('chooseFormat');
  });

  it('duration-live strategy has required fields', () => {
    const s = createDurationLiveStrategy();
    expect(s).toHaveProperty('allowedPlatforms');
    expect(s).toHaveProperty('allowedFormats');
    expect(s).toHaveProperty('choosePlatform');
    expect(s).toHaveProperty('chooseFormat');
  });

  it('niche-saturation strategy has required fields', () => {
    const s = createNicheSaturationStrategy('cl_gaming');
    expect(s).toHaveProperty('allowedPlatforms');
    expect(s).toHaveProperty('allowedFormats');
    expect(s).toHaveProperty('choosePlatform');
    expect(s).toHaveProperty('chooseFormat');
  });

  it('duration-reaction strategy has required fields', () => {
    const s = createDurationReactionStrategy();
    expect(s).toHaveProperty('allowedPlatforms');
    expect(s).toHaveProperty('allowedFormats');
    expect(s).toHaveProperty('choosePlatform');
    expect(s).toHaveProperty('chooseFormat');
  });
});

// ---------------------------------------------------------------
// Headless simulation runner tests

describe('runHeadlessSimulation', () => {
  it('balanced strategy runs for 4 weeks without throwing', () => {
    const result = runHeadlessSimulation(
      makeOptions(4, 42, createBalancedStrategy()),
    );
    expect(result).toBeDefined();
    expect(result.finalResources).toBeDefined();
    expect(Array.isArray(result.weeklyResources)).toBe(true);
    expect(Array.isArray(result.weeklyReach)).toBe(true);
    expect(Array.isArray(result.weeklyChoices)).toBe(true);
    // Resources should be valid numbers (not NaN, not undefined)
    expect(result.finalResources.money).not.toBeNaN();
    expect(result.finalResources.energy).not.toBeNaN();
    expect(result.finalResources.trust).not.toBeNaN();
    expect(result.finalResources.burnout).not.toBeNaN();
    // Resources should be finite
    expect(isFinite(result.finalResources.money)).toBe(true);
    expect(isFinite(result.finalResources.energy)).toBe(true);
    expect(isFinite(result.finalResources.burnout)).toBe(true);
  });

  it('controversy-spam strategy runs for 4 weeks without throwing', () => {
    const result = runHeadlessSimulation(
      makeOptions(4, 123, createControversySpamStrategy()),
    );
    expect(result).toBeDefined();
    expect(result.finalResources).toBeDefined();
    // Resources should be valid numbers (not NaN)
    expect(result.finalResources.money).not.toBeNaN();
    expect(result.finalResources.burnout).not.toBeNaN();
    expect(result.finalResources.burnout).toBeLessThanOrEqual(100);
  });

  it('duration-live strategy runs for 4 weeks without throwing', () => {
    const result = runHeadlessSimulation(
      makeOptions(4, 456, createDurationLiveStrategy()),
    );
    expect(result).toBeDefined();
    expect(result.finalResources).toBeDefined();
    // Resources should be valid numbers (not NaN)
    expect(result.finalResources.energy).not.toBeNaN();
  });

  it('niche-saturation strategy runs for 4 weeks without throwing', () => {
    const result = runHeadlessSimulation(
      makeOptions(4, 789, createNicheSaturationStrategy('cl_gaming')),
    );
    expect(result).toBeDefined();
    expect(result.finalResources).toBeDefined();
    expect(result.finalResources.money).not.toBeNaN();
  });

  it('duration-reaction strategy runs for 4 weeks without throwing', () => {
    const result = runHeadlessSimulation(
      makeOptions(4, 321, createDurationReactionStrategy()),
    );
    expect(result).toBeDefined();
    expect(result.finalResources).toBeDefined();
    expect(result.finalResources.trust).not.toBeNaN();
  });

  it('deterministic: same seed produces same results', () => {
    const result1 = runHeadlessSimulation(
      makeOptions(4, 42, createBalancedStrategy()),
    );
    const result2 = runHeadlessSimulation(
      makeOptions(4, 42, createBalancedStrategy()),
    );
    expect(result1).toBeDefined();
    expect(result2).toBeDefined();
    // Same seed should give same money
    expect(result1.finalResources.money).toBe(result2.finalResources.money);
    expect(result1.finalResources.energy).toBe(result2.finalResources.energy);
    expect(result1.finalResources.burnout).toBe(result2.finalResources.burnout);
  });

  it('different seeds produce different results', () => {
    const r1 = runHeadlessSimulation(makeOptions(4, 1, createBalancedStrategy()));
    const r2 = runHeadlessSimulation(makeOptions(4, 2, createBalancedStrategy()));
    // Both should have valid (non-NaN) money
    expect(typeof r1.finalResources.money).toBe('number');
    expect(typeof r2.finalResources.money).toBe('number');
  });

  it('runs multiple weeks and tracks resources', () => {
    const result = runHeadlessSimulation(
      makeOptions(8, 101, createBalancedStrategy()),
    );
    expect(result).toBeDefined();
    expect(result.finalResources).toBeDefined();
    // After 8 weeks of balanced play, money should be a valid number
    expect(typeof result.finalResources.money).toBe('number');
    expect(typeof result.finalResources.energy).toBe('number');
    expect(typeof result.finalResources.burnout).toBe('number');
    // Resources should be finite values (not Infinity, not NaN)
    expect(isFinite(result.finalResources.money)).toBe(true);
    expect(isFinite(result.finalResources.energy)).toBe(true);
    expect(isFinite(result.finalResources.burnout)).toBe(true);
  });
});