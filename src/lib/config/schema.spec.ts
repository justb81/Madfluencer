// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';
import rawBalancing from './balancing.json';
import rawPlatforms from './platforms.json';
import { balancingConfig, platformsConfig } from './index.js';
import {
  assertBalancingConfig,
  assertPlatformsConfig,
  validateBalancingConfig,
  validatePlatformsConfig,
} from './schema.js';

const FORBIDDEN_REAL_BRANDS = ['youtube', 'tiktok', 'twitch', 'instagram', 'facebook', 'snapchat'];

function clone<T>(value: T): T {
  return structuredClone(value);
}

describe('platforms config', () => {
  it('accepts the checked-in platforms.json and exports typed config', () => {
    const result = validatePlatformsConfig(rawPlatforms);
    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);
    expect(platformsConfig.asOf).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
    expect(platformsConfig.platforms.map((p) => p.id)).toEqual([
      'cliprush',
      'deepview',
      'livenest',
      'posegram',
    ]);
  });

  it('uses only fictional platform names and enables only MVP platforms', () => {
    for (const platform of platformsConfig.platforms) {
      const loweredId = platform.id.toLowerCase();
      const loweredName = platform.name.toLowerCase();
      for (const brand of FORBIDDEN_REAL_BRANDS) {
        expect(loweredId).not.toContain(brand);
        expect(loweredName).not.toContain(brand);
      }
    }

    const enabledIds = platformsConfig.platforms.filter((p) => p.enabled).map((p) => p.id);
    expect(enabledIds).toEqual(['cliprush', 'deepview']);
  });

  it('contains expected Phase 0-2 thresholds', () => {
    const byId = new Map(platformsConfig.platforms.map((p) => [p.id, p]));

    expect(byId.get('livenest')?.tiers.find((t) => t.id === 'affiliate')).toMatchObject({
      followers: 25,
      hours30d: 4,
      days30d: 4,
      avgViewers: 3,
      twoFactor: true,
    });
    expect(byId.get('deepview')?.tiers.find((t) => t.id === 'live')).toMatchObject({
      subs: 50,
      verified: true,
      noLiveBan90d: true,
      firstActivationHours: 24,
    });
    expect(byId.get('deepview')?.tiers.find((t) => t.id === 'basic')).toMatchObject({
      subs: 500,
      uploads90d: 3,
      watchHours: 3000,
      shortViews90d: 3_000_000,
    });
    expect(byId.get('deepview')?.tiers.find((t) => t.id === 'full')).toMatchObject({
      subs: 1000,
      watchHours: 4000,
      shortViews90d: 10_000_000,
    });
    expect(byId.get('cliprush')?.tiers.find((t) => t.id === 'fund')).toMatchObject({
      minAge: 18,
      followers: 10_000,
      views30d: 100_000,
      minVideoSeconds: 60,
      qualifiedViewsPerVideo: 1000,
    });
  });

  it('rejects missing or malformed metadata and non-object roots', () => {
    expect(validatePlatformsConfig(null).valid).toBe(false);

    const badMeta = clone(rawPlatforms);
    badMeta.version = '1.0';
    badMeta.asOf = '2026-13';
    const result = validatePlatformsConfig(badMeta);
    expect(result.valid).toBe(false);
    expect(result.issues.map((i) => i.path)).toEqual(['version', 'asOf']);
  });

  it('rejects duplicate platform/tier ids and invalid algorithm or format values', () => {
    const invalid = clone(rawPlatforms) as Record<string, unknown> & {
      platforms: Array<Record<string, unknown>>;
    };
    invalid.platforms[1]!.id = 'cliprush';
    (invalid.platforms[0]!.formats as Record<string, unknown>).short = -1;
    (invalid.platforms[0]!.formats as Record<string, unknown>).podcast = 1.0;
    (invalid.platforms[0]!.algorithm as Record<string, unknown>).velocityWeight = 1.5;
    invalid.platforms[0]!.brandSafety = 'extreme';
    (invalid.platforms[0]!.tiers as Array<Record<string, unknown>>)[1]!.id = 'live';
    (invalid.platforms[0]!.tiers as Array<Record<string, unknown>>)[0]!.unknownField = 123;

    const result = validatePlatformsConfig(invalid);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('platforms[1].id');
    expect(paths).toContain('platforms[0].formats.short');
    expect(paths).toContain('platforms[0].formats.podcast');
    expect(paths).toContain('platforms[0].algorithm.velocityWeight');
    expect(paths).toContain('platforms[0].brandSafety');
    expect(paths).toContain('platforms[0].tiers[1].id');
    expect(paths).toContain('platforms[0].tiers[0].unknownField');
  });

  it('throws descriptive errors from assertPlatformsConfig on invalid input', () => {
    expect(() => assertPlatformsConfig({ version: 'bad', asOf: '2026-00', platforms: [] })).toThrow(
      /Invalid platforms config/,
    );
  });

  it('rejects malformed algorithm, audience, formats, and tier entries', () => {
    const result = validatePlatformsConfig({
      version: '1.0.0',
      asOf: '2026-12',
      platforms: [
        'not-an-object',
        {
          id: 'Bad ID',
          name: '',
          enabled: 'yes',
          formats: { short: 1, long: 1, live: 1, text: 1, image: -0.5 },
          algorithm: { decayHalfLifeDays: -1 },
          audience: [],
          brandSafety: 'high',
          tiers: ['not-a-tier', { id: 'BAD', followers: -5, verified: 'nope', unlocks: [] }],
        },
        {
          id: 'ok-id',
          name: 'Ok',
          enabled: true,
          formats: 'invalid',
          algorithm: 'invalid',
          audience: ['adults'],
          brandSafety: 'low',
          tiers: [],
        },
        {
          id: 'algo-edge',
          name: 'Algo Edge',
          enabled: true,
          formats: { short: 1, long: 1, live: 1, text: 1 },
          algorithm: { decayHalfLifeDays: 1, badType: 'x', negFactor: -2 },
          audience: ['adults'],
          brandSafety: 'medium',
          tiers: [{ id: 't1', followers: 10 }],
        },
      ],
    });
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('platforms[0]');
    expect(paths).toContain('platforms[1].id');
    expect(paths).toContain('platforms[1].name');
    expect(paths).toContain('platforms[1].enabled');
    expect(paths).toContain('platforms[1].formats.image');
    expect(paths).toContain('platforms[1].algorithm.decayHalfLifeDays');
    expect(paths).toContain('platforms[1].algorithm');
    expect(paths).toContain('platforms[1].audience');
    expect(paths).toContain('platforms[1].tiers[0]');
    expect(paths).toContain('platforms[1].tiers[1].id');
    expect(paths).toContain('platforms[1].tiers[1].followers');
    expect(paths).toContain('platforms[1].tiers[1].verified');
    expect(paths).toContain('platforms[1].tiers[1].unlocks');
    expect(paths).toContain('platforms[2].formats');
    expect(paths).toContain('platforms[2].algorithm');
    expect(paths).toContain('platforms[2].tiers');
    expect(paths).toContain('platforms[3].algorithm.badType');
    expect(paths).toContain('platforms[3].algorithm.negFactor');
  });
});

describe('balancing config', () => {
  it('accepts the checked-in balancing.json matched against platforms.json', () => {
    const platformIds = platformsConfig.platforms.map((p) => p.id);
    const result = validateBalancingConfig(rawBalancing, platformIds);
    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);
    expect(balancingConfig.asOf).toBe(platformsConfig.asOf);
    expect(balancingConfig.time.slotsPerDay).toBe(4);
    expect(balancingConfig.time.daysPerWeek).toBe(7);
    expect(balancingConfig.phase0.equipmentTiers.length).toBeGreaterThanOrEqual(3);
  });

  it('rejects missing platform baseReach entries', () => {
    const bad = clone(rawBalancing) as Record<string, unknown> & {
      phase0: { baseReach: { byPlatform: Record<string, number> } };
    };
    delete bad.phase0.baseReach.byPlatform.posegram;
    const result = validateBalancingConfig(
      bad,
      platformsConfig.platforms.map((p) => p.id),
    );
    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual({
      path: 'phase0.baseReach.byPlatform.posegram',
      message: 'missing base reach entry for platform "posegram"',
    });
  });

  it('rejects invalid resources, viewer ranges, and non-monotonic equipment tiers', () => {
    const bad = clone(rawBalancing);
    bad.phase0.initialResources.energy = 150;
    bad.phase0.initialResources.burnoutThreshold = 100;
    bad.phase0.initialResources.trust = 120;
    bad.phase0.baseReach.initialViewersMin = 5;
    bad.phase0.baseReach.initialViewersMax = 2;
    bad.phase0.equipmentTiers[0]!.cost = 50;
    bad.phase0.equipmentTiers[2]!.cost = 100;
    bad.phase0.equipmentTiers[2]!.qualityMultiplier = 1.1;
    bad.phase0.equipmentTiers[2]!.minLiveQuality = 1.5;

    const result = validateBalancingConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('phase0.initialResources.energy');
    expect(paths).toContain('phase0.initialResources.burnoutThreshold');
    expect(paths).toContain('phase0.initialResources.trust');
    expect(paths).toContain('phase0.baseReach.initialViewersMax');
    expect(paths).toContain('phase0.equipmentTiers[0].cost');
    expect(paths).toContain('phase0.equipmentTiers[2].cost');
    expect(paths).toContain('phase0.equipmentTiers[2].qualityMultiplier');
    expect(paths).toContain('phase0.equipmentTiers[2].minLiveQuality');
  });

  it('throws descriptive errors from assertBalancingConfig on invalid input', () => {
    expect(() => assertBalancingConfig(null)).toThrow(/Invalid balancing config/);
  });

  it('rejects missing sections and invalid equipment tier entries', () => {
    const missing = validateBalancingConfig({ version: '1.0.0', asOf: '2026-12' });
    expect(missing.valid).toBe(false);
    expect(missing.issues.map((i) => i.path)).toEqual(['time', 'phase0']);

    const invalid = validateBalancingConfig({
      version: '1.0.0',
      asOf: '2026-12',
      time: { slotsPerDay: 0, daysPerWeek: 1.5 },
      phase0: {
        initialResources: 'bad',
        baseReach: 'bad',
        graduation: { targetFollowers: 0, minStableDays: -1, requireNiche: 'yes' },
        equipmentTiers: [
          'bad',
          { id: 'BAD', nameKey: '', level: 1, cost: 0, qualityMultiplier: 1, minLiveQuality: 0.2 },
          {
            id: 'dup',
            nameKey: 'a',
            level: 1,
            cost: 10,
            qualityMultiplier: 1.2,
            minLiveQuality: 0.3,
          },
          {
            id: 'dup',
            nameKey: 'b',
            level: -1,
            cost: -5,
            qualityMultiplier: 0,
            minLiveQuality: 0.4,
          },
        ],
      },
    });
    expect(invalid.valid).toBe(false);
    const paths = invalid.issues.map((i) => i.path);
    expect(paths).toContain('time.slotsPerDay');
    expect(paths).toContain('time.daysPerWeek');
    expect(paths).toContain('phase0.initialResources');
    expect(paths).toContain('phase0.baseReach');
    expect(paths).toContain('phase0.graduation.targetFollowers');
    expect(paths).toContain('phase0.graduation.minStableDays');
    expect(paths).toContain('phase0.graduation.requireNiche');
    expect(paths).toContain('phase0.equipmentTiers[0]');
    expect(paths).toContain('phase0.equipmentTiers[1].id');
    expect(paths).toContain('phase0.equipmentTiers[1].nameKey');
    expect(paths).toContain('phase0.equipmentTiers[2].level');
    expect(paths).toContain('phase0.equipmentTiers[3].id');
    expect(paths).toContain('phase0.equipmentTiers[3].level');
    expect(paths).toContain('phase0.equipmentTiers[3].cost');
    expect(paths).toContain('phase0.equipmentTiers[3].qualityMultiplier');

    const badSubsections = validateBalancingConfig({
      version: '1.0.0',
      asOf: '2026-12',
      time: { slotsPerDay: 4, daysPerWeek: 7 },
      phase0: {
        initialResources: {
          money: -1,
          energy: 10,
          maxEnergy: 0,
          trust: 50,
          brandReputation: 10,
          trendKnowledge: 0,
          burnoutThreshold: 5,
        },
        baseReach: {
          startingFollowers: -1,
          initialViewersMin: -1,
          initialViewersMax: -2,
          byPlatform: { cliprush: 0 },
        },
        graduation: 'bad',
        equipmentTiers: [],
      },
    });
    expect(badSubsections.valid).toBe(false);
    expect(badSubsections.issues.map((i) => i.path)).toContain('phase0.initialResources.maxEnergy');
    expect(badSubsections.issues.map((i) => i.path)).toContain(
      'phase0.baseReach.byPlatform.cliprush',
    );
    expect(badSubsections.issues.map((i) => i.path)).toContain('phase0.graduation');
    expect(badSubsections.issues.map((i) => i.path)).toContain('phase0.equipmentTiers');
  });
});
