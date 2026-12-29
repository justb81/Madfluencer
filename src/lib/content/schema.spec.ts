// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import rawPacks from './packs.json';
import { contentConfig } from './index.js';
import { assertContentConfig, validateContentConfig, type ContentConfig } from './schema.js';

const FORBIDDEN_REAL_BRANDS = ['youtube', 'tiktok', 'twitch', 'instagram', 'facebook', 'snapchat'];

function clone<T>(value: T): T {
  return structuredClone(value);
}

describe('content config', () => {
  it('accepts the checked-in packs.json and exports typed config', () => {
    const result = validateContentConfig(rawPacks);
    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);

    // contentConfig is produced by importing index.js (executes the assert at load)
    expect(contentConfig.version).toBe(rawPacks.version);
    expect(contentConfig.formats.length).toBeGreaterThan(0);

    const config = assertContentConfig(rawPacks);
    expect(config.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(config.asOf).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
    expect(config.formats.length).toBeGreaterThan(0);
    expect(config.clusters.length).toBeGreaterThan(0);
    expect(config.advertisements.length).toBeGreaterThan(0);
    expect(config.residents.length).toBeGreaterThan(0);

    // Only fictional names — no real platforms, brands or people.
    for (const format of config.formats) {
      const loweredId = format.id.toLowerCase();
      const loweredTitle = format.title.toLowerCase();
      for (const brand of FORBIDDEN_REAL_BRANDS) {
        expect(loweredId).not.toContain(brand);
        expect(loweredTitle).not.toContain(brand);
      }
    }
    for (const resident of config.residents) {
      const loweredName = resident.name.toLowerCase();
      for (const brand of FORBIDDEN_REAL_BRANDS) {
        expect(loweredName).not.toContain(brand);
      }
    }
  });

  it('exposes the same types as the config module', () => {
    const config: ContentConfig = assertContentConfig(rawPacks);
    expect(config.formats[0]!.id).toBeTypeOf('string');
    expect(config.clusters[0]!.id).toBeTypeOf('string');
    expect(config.events[0]!.id).toBeTypeOf('string');
    expect(config.advertisements[0]!.id).toBeTypeOf('string');
    expect(config.residents[0]!.id).toBeTypeOf('string');
  });

  it('rejects non-object roots and missing required sections', () => {
    expect(validateContentConfig(null).valid).toBe(false);
    expect(validateContentConfig('not-an-object').valid).toBe(false);

    const missing = validateContentConfig({ version: '1.0.0', asOf: '2026-12' });
    expect(missing.valid).toBe(false);
    expect(missing.issues.map((i) => i.path)).toEqual([
      'formats',
      'clusters',
      'advertisements',
      'events',
      'residents',
    ]);
  });

  it('requires metadata (version and asOf)', () => {
    const noMeta = clone(rawPacks) as Record<string, unknown>;
    delete noMeta.version;
    delete noMeta.asOf;
    const result = validateContentConfig(noMeta);
    expect(result.valid).toBe(false);
    expect(result.issues.map((i) => i.path)).toContain('version');
    expect(result.issues.map((i) => i.path)).toContain('asOf');

    const badMeta = clone(rawPacks) as Record<string, unknown>;
    badMeta.version = '1.0';
    badMeta.asOf = '2026-13';
    const badResult = validateContentConfig(badMeta);
    expect(badResult.valid).toBe(false);
    expect(badResult.issues.map((i) => i.path)).toEqual(['version', 'asOf']);
  });

  it('rejects malformed formats', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      formats: Array<Record<string, unknown>>;
    };
    bad.formats[0]!.id = 'Bad ID';
    bad.formats[0]!.title = '';
    (bad.formats[0]!.tags as Record<string, unknown>).topic = [];
    (bad.formats[0]!.cost as Record<string, unknown>).money = -5;
    (bad.formats[0]!.cost as Record<string, unknown>).energy = -1;
    (bad.formats[0]!.cost as Record<string, unknown>).timeSlots = -1;
    bad.formats[0]!.fatigue = -0.1;
    (bad.formats[0]!.risk as Record<string, unknown>).controversy = -0.1;

    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('formats[0].id');
    expect(paths).toContain('formats[0].title');
    expect(paths).toContain('formats[0].tags.topic');
    expect(paths).toContain('formats[0].cost.money');
    expect(paths).toContain('formats[0].cost.energy');
    expect(paths).toContain('formats[0].cost.timeSlots');
    expect(paths).toContain('formats[0].fatigue');
    expect(paths).toContain('formats[0].risk.controversy');
  });

  it('rejects missing or invalid tag axes in a format', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      formats: Array<Record<string, unknown>>;
    };
    bad.formats[0]!.tags = 'not-an-object';
    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    expect(result.issues.map((i) => i.path)).toContain('formats[0].tags');
  });

  it('rejects malformed clusters', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      clusters: Array<Record<string, unknown>>;
    };
    bad.clusters[0]!.id = 'Bad ID';
    bad.clusters[0]!.size = -100;
    bad.clusters[0]!.loyalty = 1.5;
    bad.clusters[0]!.adTolerance = -0.1;
    (bad.clusters[0]!.interests as Record<string, unknown>).gaming = 'high';
    (bad.clusters[0]!.activity as Record<string, unknown>).xyz = 0.5;

    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('clusters[0].id');
    expect(paths).toContain('clusters[0].size');
    expect(paths).toContain('clusters[0].loyalty');
    expect(paths).toContain('clusters[0].adTolerance');
    expect(paths).toContain('clusters[0].interests.gaming');
    expect(paths).toContain('clusters[0].activity.xyz');
  });

  it('rejects malformed advertisements', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      advertisements: Array<Record<string, unknown>>;
    };
    bad.advertisements[0]!.id = 'Bad ID';
    bad.advertisements[0]!.name = '';
    bad.advertisements[0]!.targetClusters = [];
    bad.advertisements[0]!.minReach = -100;
    bad.advertisements[0]!.durationWeeks = 0;
    bad.advertisements[0]!.brandSafety = 'extreme';
    bad.advertisements[0]!.labelingRequired = 'yes';

    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('advertisements[0].id');
    expect(paths).toContain('advertisements[0].name');
    expect(paths).toContain('advertisements[0].targetClusters');
    expect(paths).toContain('advertisements[0].minReach');
    expect(paths).toContain('advertisements[0].durationWeeks');
    expect(paths).toContain('advertisements[0].brandSafety');
    expect(paths).toContain('advertisements[0].labelingRequired');
  });

  it('rejects malformed events', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      events: Array<Record<string, unknown>>;
    };
    bad.events[0]!.id = 'Bad ID';
    bad.events[0]!.title = '';
    (bad.events[0]!.conditions as Record<string, unknown>).minReach = -1;
    (bad.events[0]!.weights as Record<string, unknown>).controversy = 'high';
    bad.events[0]!.choices = [];
    bad.events[0]!.choices = [
      {
        label: '',
        weight: -1,
        consequences: {
          reachChange: 'lots',
          moneyChange: NaN,
          energyChange: Infinity,
        },
      },
    ];

    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('events[0].id');
    expect(paths).toContain('events[0].title');
    expect(paths).toContain('events[0].conditions.minReach');
    expect(paths).toContain('events[0].weights.controversy');
    expect(paths).toContain('events[0].choices[0].label');
    expect(paths).toContain('events[0].choices[0].weight');
    expect(paths).toContain('events[0].choices[0].consequences.reachChange');
    expect(paths).toContain('events[0].choices[0].consequences.moneyChange');
    expect(paths).toContain('events[0].choices[0].consequences.energyChange');
  });

  it('rejects malformed residents', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      residents: Array<Record<string, unknown>>;
    };
    bad.residents[0]!.id = 'Bad ID';
    bad.residents[0]!.name = '';
    bad.residents[0]!.themes = [];
    bad.residents[0]!.tone = '';
    bad.residents[0]!.cluster = 'Bad ID';
    (bad.residents[0]!.skills as Record<string, unknown>).schnitt = -2;
    (bad.residents[0]!.needs as Record<string, unknown>).ruhe = -1;
    bad.residents[0]!.personality = 'not-an-object';

    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('residents[0].id');
    expect(paths).toContain('residents[0].name');
    expect(paths).toContain('residents[0].themes');
    expect(paths).toContain('residents[0].tone');
    expect(paths).toContain('residents[0].cluster');
    expect(paths).toContain('residents[0].skills.schnitt');
    expect(paths).toContain('residents[0].needs.ruhe');
    expect(paths).toContain('residents[0].personality');
  });

  it('throws descriptive errors from assertContentConfig on invalid input', () => {
    expect(() => assertContentConfig(null)).toThrow(/Invalid content config/);
  });

  it('rejects non-object entries inside each array', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      formats: Array<unknown>;
      clusters: Array<unknown>;
      advertisements: Array<unknown>;
      events: Array<unknown>;
      residents: Array<unknown>;
    };
    bad.formats[0] = 'not-a-format';
    bad.clusters[0] = 'not-a-cluster';
    bad.advertisements[0] = 'not-an-ad';
    bad.events[0] = 'not-an-event';
    bad.residents[0] = 'not-a-resident';

    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('formats[0]');
    expect(paths).toContain('clusters[0]');
    expect(paths).toContain('advertisements[0]');
    expect(paths).toContain('events[0]');
    expect(paths).toContain('residents[0]');
  });

  it('covers remaining consequence, resident and condition edge branches', () => {
    const bad = clone(rawPacks) as Record<string, unknown> & {
      events: Array<Record<string, unknown>>;
      residents: Array<Record<string, unknown>>;
    };
    // reputationChange invalid on a choice consequence
    const choice0 = (bad.events[0]!.choices as Record<string, unknown>[])[0]!;
    (choice0.consequences as Record<string, unknown>).reputationChange = 'high';
    // resident with non-record skills, needs and personality
    bad.residents[0]!.skills = 'not-an-object';
    bad.residents[0]!.needs = 42;
    bad.residents[0]!.personality = 'not-an-object';
    // event conditions as a non-object, non-null value
    bad.events[0]!.conditions = 'not-conditions';

    const result = validateContentConfig(bad);
    expect(result.valid).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toContain('events[0].choices[0].consequences.reputationChange');
    expect(paths).toContain('residents[0].skills');
    expect(paths).toContain('residents[0].needs');
    expect(paths).toContain('residents[0].personality');
    expect(paths).toContain('events[0].conditions');
  });
});
