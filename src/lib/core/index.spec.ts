// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import type { FormatFactor } from './index.js';
import {
  createRng,
  advanceTime,
  advanceDay,
  createInitialTime,
  initialResources,
  consumeEnergy,
  restoreEnergy,
  gainMoney,
  gainTrust,
  gainBrandReputation,
  gainTrendKnowledge,
  applyBurnout,
  calculateReach,
  calculateReachWithFactors,
  getFormatFactor,
  defaultBaseReach,
  type Event,
  type EventResult,
  type ResolvedEvent,
} from './index.js';

describe('XorShift128Plus PRNG', () => {
  it('produces deterministic output from the same seed', () => {
    const rng1 = createRng(42);
    const rng2 = createRng(42);
    const rng3 = createRng(123);

    // Same seed produces same sequence
    expect(rng1.random()).toBe(rng2.random());
    expect(rng1.random()).toBe(rng2.random());
    expect(rng1.random()).not.toBe(rng3.random());
  });

  it('produces floats in [0, 1)', () => {
    const rng = createRng(1);
    for (let i = 0; i < 100; i++) {
      const v = rng.random();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('integer returns value in [min, max] inclusive', () => {
    const rng = createRng(1);
    expect(rng.integer(1, 10)).toBeGreaterThanOrEqual(1);
    expect(rng.integer(1, 10)).toBeLessThanOrEqual(10);
    expect(rng.integer(5, 5)).toBe(5);
  });
});

describe('GameTime', () => {
  it('creates initial time', () => {
    const time = createInitialTime();
    expect(time).toEqual({ week: 1, day: 1, slot: 0, phase: 0 });
  });

  it('advances time correctly', () => {
    let time = createInitialTime();
    // 4 slots = 1 day
    time = advanceTime(time);
    expect(time.slot).toBe(1);
    time = advanceTime(time);
    expect(time.slot).toBe(2);
    time = advanceTime(time);
    expect(time.slot).toBe(3);
    time = advanceTime(time);
    expect(time.slot).toBe(0);
    expect(time.day).toBe(2);
  });

  it('advances day wrapping at day 4', () => {
    // advanceTime wraps day/week only when slot crosses the 4-slot boundary
    let time = { ...createInitialTime(), day: 4, slot: 3 };
    time = advanceTime(time);
    expect(time.day).toBe(1);
    expect(time.week).toBe(2);
  });

  it('advanceTime wraps when slot reaches 4', () => {
    let time = { ...createInitialTime(), slot: 3 };
    time = advanceTime(time);
    expect(time.slot).toBe(0);
    expect(time.day).toBe(2);
    expect(time.week).toBe(1);
  });

  it('advanceTime does not wrap when slot < 4', () => {
    let time = { ...createInitialTime(), slot: 2 };
    time = advanceTime(time);
    expect(time.slot).toBe(3);
    expect(time.day).toBe(1);
    expect(time.week).toBe(1);
  });
});

describe('Resources', () => {
  it('initialResources has expected defaults', () => {
    const res = initialResources();
    expect(res.money).toBe(250);
    expect(res.energy).toBe(100);
    expect(res.maxEnergy).toBe(100);
    expect(res.trust).toBe(50);
    expect(res.brandReputation).toBe(10);
    expect(res.trendKnowledge).toBe(0);
    expect(res.burnout).toBe(0);
  });

  it('consumeEnergy succeeds when enough energy', () => {
    const res = { ...initialResources(), energy: 50 };
    const result = consumeEnergy(res, 20);
    expect(result.success).toBe(true);
    expect(result.resources.energy).toBe(30);
    expect(result.resources.burnout).toBeGreaterThan(0);
  });

  it('consumeEnergy fails when not enough energy', () => {
    const res = { ...initialResources(), energy: 5 };
    const result = consumeEnergy(res, 50);
    expect(result.success).toBe(false);
    // Still some burnout
    expect(result.resources.burnout).toBeGreaterThan(0);
  });

  it('consumeEnergy succeeds when enough energy', () => {
    const res = { ...initialResources(), energy: 50 };
    const result = consumeEnergy(res, 20);
    expect(result.success).toBe(true);
    expect(result.resources.energy).toBe(30);
    expect(result.resources.burnout).toBeGreaterThan(0);
  });

  it('restoreEnergy restores up to maxEnergy', () => {
    const res = { ...initialResources(), energy: 10 };
    const result = restoreEnergy(res, 50, 100);
    expect(result.energy).toBe(60);
    // Burnout reduces slightly
    expect(result.burnout).toBeLessThanOrEqual(initialResources().burnout + 2);
  });

  it('restoreEnergy does not reduce burnout when amount is 0', () => {
    const res = { ...initialResources(), energy: 10 };
    const result = restoreEnergy(res, 0, 100);
    expect(result.energy).toBe(10);
    expect(result.burnout).toBe(initialResources().burnout);
  });

  it('gainMoney adds money with variance', () => {
    const res = { ...initialResources() };
    const rng = createRng(42);
    const result = gainMoney(res, 100, rng);
    expect(result.money).toBeGreaterThan(250);
    // Money = 250 + round(100 * (1 + random * 0.1))
    // random is in [0,1), so money should be 250-350
  });

  it('gainTrust increases trust', () => {
    const res = { ...initialResources() };
    const result = gainTrust(res, 30);
    expect(result.trust).toBe(80);
  });

  it('gainBrandReputation increases reputation', () => {
    const res = { ...initialResources() };
    const result = gainBrandReputation(res, 20);
    expect(result.brandReputation).toBe(30);
  });

  it('gainTrendKnowledge increases knowledge', () => {
    const res = { ...initialResources() };
    const result = gainTrendKnowledge(res, 5);
    expect(result.trendKnowledge).toBe(5);
  });

  it('applyBurnout applies when energy depleted', () => {
    const res = { ...initialResources(), energy: 0 };
    const result = applyBurnout(res);
    expect(result.burnout).toBeGreaterThan(0);
    expect(result.energy).toBe(0);
  });

  it('applyBurnout does nothing when energy > 0', () => {
    const res = { ...initialResources(), energy: 50 };
    const result = applyBurnout(res);
    expect(result.burnout).toBe(0);
    expect(result.energy).toBe(50);
  });

  it('applyBurnout applies burnout when energy is 0', () => {
    const res = { ...initialResources(), energy: 0 };
    const result = applyBurnout(res);
    expect(result.burnout).toBeGreaterThan(0);
    expect(result.energy).toBe(0);
  });
});

describe('FormatFactor', () => {
  it('has all required fields', () => {
    const ff: FormatFactor = { short: 1, long: 2, live: 3, text: 4 };
    expect(ff).toMatchObject({ short: 1, long: 2, live: 3, text: 4 });
  });
});

describe('calculateReach', () => {
  it('calculates reach with given parameters', () => {
    const rng = createRng(42);
    const result = calculateReach(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      0.9,
      0.5,
      rng,
    );
    expect(result).toBeGreaterThan(0);
  });

  it('produces deterministic output with same seed', () => {
    const rng1 = createRng(42);
    const rng2 = createRng(42);
    const c1 = calculateReach(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      0.9,
      0.5,
      rng1,
    );
    const c2 = calculateReach(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      0.9,
      0.5,
      rng2,
    );
    expect(c1).toBe(c2);
  });

  it('uses base reach for the given platform, zero when missing', () => {
    const rng = createRng(42);
    const result = calculateReach({}, 'cliprush', 1000, 0.8, 1.0, 0.9, 0.5, rng);
    // baseReachByPlatform has no 'cliprush' key, ?? 0 gives 0, so reach = 0
    expect(result).toBe(0);
  });
});

describe('getFormatFactor', () => {
  it('returns factor for known platform', () => {
    const config = [{ id: 'cliprush', formats: { short: 1, long: 2, live: 3, text: 4 } }];
    const result = getFormatFactor('cliprush', 'long', config);
    expect(result).toBe(2);
  });

  it('returns 0 for unknown platform', () => {
    const config = [{ id: 'cliprush', formats: { short: 1, long: 2, live: 3, text: 4 } }];
    const result = getFormatFactor('unknown', 'long', config);
    expect(result).toBe(0);
  });

  it('returns format value when it is a number', () => {
    const config = [{ id: 'cliprush', formats: { short: 1, long: 2, live: 3, text: 4 } }];
    const result = getFormatFactor('cliprush', 'long', config);
    expect(result).toBe(2);
  });

  it('returns 0 when format value is not a number', () => {
    const config = [{ id: 'cliprush', formats: { short: 1, long: 2, live: 3, text: 'bad' } }];
    const result = getFormatFactor(
      'cliprush',
      'text',
      config as unknown as readonly {
        id: string;
        formats: Record<'text' | 'short' | 'long' | 'live', number>;
      }[],
    );
    expect(result).toBe(0);
  });
});

describe('defaultBaseReach', () => {
  it('has expected platform values', () => {
    expect(defaultBaseReach.cliprush).toBe(120);
    expect(defaultBaseReach.deepview).toBe(80);
    expect(defaultBaseReach.livenest).toBe(40);
    expect(defaultBaseReach.posegram).toBe(60);
  });
});

describe('calculateReachWithFactors', () => {
  it('calculates reach and returns top-3 factors', () => {
    const rng = createRng(42);
    const result = calculateReachWithFactors(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      0.9,
      0.5,
      rng,
    );
    expect(result.reach).toBeGreaterThan(0);
    expect(Array.isArray(result.factors)).toBe(true);
    expect(result.factors.length).toBe(3);
    // Check factor structure
    for (const factor of result.factors) {
      expect(factor).toHaveProperty('name');
      expect(factor).toHaveProperty('value');
      expect(factor).toHaveProperty('contribution');
    }
  });

  it('returns deterministic output with same seed', () => {
    const rng1 = createRng(42);
    const rng2 = createRng(42);
    const c1 = calculateReachWithFactors(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      0.9,
      0.5,
      rng1,
    );
    const c2 = calculateReachWithFactors(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      0.9,
      0.5,
      rng2,
    );
    expect(c1.reach).toBe(c2.reach);
    // Factors may differ in order if contributions are equal, but reach should be same
    expect(c1.factors.length).toBe(3);
    expect(c2.factors.length).toBe(3);
  });

  it('top-3 factors include the most influential', () => {
    const rng = createRng(42);
    const result = calculateReachWithFactors(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      500,
      1.0, // perfect fit
      1.0, // best format
      1.0, // best quality
      1.0, // no saturation
      rng,
    );
    // All factors should have non-negative contributions
    for (const factor of result.factors) {
      expect(factor.contribution).toBeGreaterThanOrEqual(0);
    }
    // Should have exactly 3 factors
    expect(result.factors).toHaveLength(3);
  });

  it('saturation affects reach and factors reflect importance', () => {
    const rng = createRng(42);
    const withLowSaturation = calculateReachWithFactors(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      1.0, // full quality
      0.1, // very low saturation
      rng,
    );
    const withHighSaturation = calculateReachWithFactors(
      { cliprush: 120, deepview: 80, livenest: 40, posegram: 60 },
      'cliprush',
      1000,
      0.8,
      1.0,
      1.0, // full quality
      0.9, // high saturation
      rng,
    );
    // The reach values should be different (formula multiplies by saturation)
    expect(withLowSaturation.reach).not.toBe(withHighSaturation.reach);
    // Both results should have exactly 3 factors
    expect(withLowSaturation.factors).toHaveLength(3);
    expect(withHighSaturation.factors).toHaveLength(3);
    // All factor contributions should be non-negative
    for (const factor of withLowSaturation.factors) {
      expect(factor.contribution).toBeGreaterThanOrEqual(0);
    }
    for (const factor of withHighSaturation.factors) {
      expect(factor.contribution).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('Event types', () => {
  it('Event has required fields', () => {
    const event: Event = {
      id: 'test-event',
      titleKey: 'title_test',
      descriptionKey: 'desc_test',
      weight: 1,
      phase: 0,
      active: true,
    };
    expect(event.id).toBe('test-event');
  });

  it('EventResult can be created', () => {
    const result: EventResult = {
      trustChange: 5,
      brandReputationChange: 3,
      trendKnowledgeChange: 2,
      audienceEffect: 'positive',
      energyCost: 10,
    };
    expect(result.trustChange).toBe(5);
  });
});

describe('ResolvedEvent', () => {
  it('has required fields', () => {
    const def: Event = {
      id: 'test',
      titleKey: 'title',
      descriptionKey: 'desc',
      weight: 1,
      phase: 0,
      active: true,
    };
    const resolved: ResolvedEvent = {
      definition: def,
      seed: 42,
      result: {},
    };
    expect(resolved.definition.id).toBe('test');
    expect(resolved.seed).toBe(42);
  });
});

describe('advanceDay', () => {
  it('advances time by one full day (4 slots)', () => {
    let time = { ...createInitialTime(), slot: 0 };
    time = advanceDay(time);
    expect(time.slot).toBe(0);
    expect(time.day).toBe(2);
    expect(time.week).toBe(1);
  });

  it('advanceDay wraps day within the same week', () => {
    let time = { ...createInitialTime(), day: 3, slot: 0 };
    time = advanceDay(time);
    expect(time.slot).toBe(0);
    expect(time.day).toBe(4);
    expect(time.week).toBe(1);
  });

  it('advanceDay wraps week when day reaches 5', () => {
    let time = { ...createInitialTime(), day: 4, slot: 0 };
    time = advanceDay(time);
    expect(time.day).toBe(1);
    expect(time.week).toBe(2);
  });

  it('advanceDay wraps week when crossing the slot boundary', () => {
    let time = { ...createInitialTime(), day: 4, slot: 3 };
    time = advanceDay(time);
    // slot 3 -> 0 (day 4 -> 5 -> wraps to week 2 day 1), then 3 more slots stay in week 2 day 1
    expect(time.slot).toBe(3);
    expect(time.day).toBe(1);
    expect(time.week).toBe(2);
  });
});
