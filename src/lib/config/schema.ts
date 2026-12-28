// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

export type CoreFormatKey = 'short' | 'long' | 'live' | 'text';
export type OptionalFormatKey = 'image' | 'story';
export type FormatKey = CoreFormatKey | OptionalFormatKey;

export type BrandSafetyLevel = 'low' | 'medium' | 'high';

export interface PlatformAlgorithmConfig {
  decayHalfLifeDays: number;
  [param: string]: number;
}

export interface PlatformTierConfig {
  id: string;
  followers?: number;
  subs?: number;
  minAge?: number;
  views30d?: number;
  minVideoSeconds?: number;
  qualifiedViewsPerVideo?: number;
  verified?: boolean;
  noLiveBan90d?: boolean;
  firstActivationHours?: number;
  uploads90d?: number;
  watchHours?: number;
  shortViews90d?: number;
  hours30d?: number;
  days30d?: number;
  avgViewers?: number;
  twoFactor?: boolean;
  unlocks?: string[];
}

export interface PlatformConfig {
  id: string;
  name: string;
  enabled: boolean;
  formats: Record<CoreFormatKey, number> & Partial<Record<OptionalFormatKey, number>>;
  algorithm: PlatformAlgorithmConfig;
  audience: string[];
  brandSafety: BrandSafetyLevel;
  tiers: PlatformTierConfig[];
}

export interface VersionedConfigMeta {
  version: string;
  asOf: string;
}

export interface PlatformsConfig extends VersionedConfigMeta {
  platforms: PlatformConfig[];
}

export interface TimeConfig {
  slotsPerDay: number;
  daysPerWeek: number;
}

export interface InitialResourcesConfig {
  money: number;
  energy: number;
  maxEnergy: number;
  trust: number;
  brandReputation: number;
  trendKnowledge: number;
  burnoutThreshold: number;
}

export interface BaseReachConfig {
  startingFollowers: number;
  initialViewersMin: number;
  initialViewersMax: number;
  byPlatform: Record<string, number>;
}

export interface Phase0GraduationConfig {
  targetFollowers: number;
  minStableDays: number;
  requireNiche: boolean;
}

export interface EquipmentTierConfig {
  id: string;
  level: number;
  nameKey: string;
  cost: number;
  qualityMultiplier: number;
  minLiveQuality: number;
}

export interface Phase0BalancingConfig {
  initialResources: InitialResourcesConfig;
  baseReach: BaseReachConfig;
  graduation: Phase0GraduationConfig;
  equipmentTiers: EquipmentTierConfig[];
}

export interface BalancingConfig extends VersionedConfigMeta {
  time: TimeConfig;
  phase0: Phase0BalancingConfig;
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;
const AS_OF_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;
const ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/;
const CORE_FORMATS: readonly CoreFormatKey[] = ['short', 'long', 'live', 'text'];
const ALL_FORMATS: readonly FormatKey[] = ['short', 'long', 'live', 'text', 'image', 'story'];
const BRAND_SAFETY_LEVELS: readonly BrandSafetyLevel[] = ['low', 'medium', 'high'];

const TIER_NUMERIC_FIELDS: readonly (keyof PlatformTierConfig)[] = [
  'followers',
  'subs',
  'minAge',
  'views30d',
  'minVideoSeconds',
  'qualifiedViewsPerVideo',
  'firstActivationHours',
  'uploads90d',
  'watchHours',
  'shortViews90d',
  'hours30d',
  'days30d',
  'avgViewers',
];
const TIER_BOOLEAN_FIELDS: readonly (keyof PlatformTierConfig)[] = [
  'verified',
  'noLiveBan90d',
  'twoFactor',
];
const TIER_ALLOWED_FIELDS = new Set<string>([
  'id',
  ...TIER_NUMERIC_FIELDS,
  ...TIER_BOOLEAN_FIELDS,
  'unlocks',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isFinitePositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isPositiveInteger(value: unknown): value is number {
  return isFinitePositive(value) && Number.isInteger(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

function validateMeta(data: Record<string, unknown>, issues: ValidationIssue[]): void {
  if (typeof data.version !== 'string' || !SEMVER_PATTERN.test(data.version)) {
    issues.push({ path: 'version', message: 'must match semver format X.Y.Z' });
  }
  if (typeof data.asOf !== 'string' || !AS_OF_PATTERN.test(data.asOf)) {
    issues.push({ path: 'asOf', message: 'must match YYYY-MM format with month 01-12' });
  }
}

function validateAlgorithm(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ path, message: 'must be an object' });
    return;
  }

  if (!isFiniteNonNegative(value.decayHalfLifeDays)) {
    issues.push({
      path: `${path}.decayHalfLifeDays`,
      message: 'must be a finite non-negative number',
    });
  }

  const extraEntries = Object.entries(value).filter(([key]) => key !== 'decayHalfLifeDays');
  if (extraEntries.length === 0) {
    issues.push({
      path,
      message: 'must define at least one algorithm parameter besides decayHalfLifeDays',
    });
  }

  for (const [key, param] of extraEntries) {
    const paramPath = `${path}.${key}`;
    if (typeof param !== 'number' || !Number.isFinite(param)) {
      issues.push({ path: paramPath, message: 'must be a finite number' });
      continue;
    }
    if (key.endsWith('Weight') && (param < 0 || param > 1)) {
      issues.push({ path: paramPath, message: 'weight must be between 0 and 1' });
    } else if (param < 0) {
      issues.push({ path: paramPath, message: 'must be non-negative' });
    }
  }
}

function validateTier(
  value: unknown,
  path: string,
  seenTierIds: Set<string>,
  issues: ValidationIssue[],
): void {
  if (!isRecord(value)) {
    issues.push({ path, message: 'must be an object' });
    return;
  }

  if (!isValidId(value.id)) {
    issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
  } else if (seenTierIds.has(value.id)) {
    issues.push({ path: `${path}.id`, message: `duplicate tier id "${value.id}"` });
  } else {
    seenTierIds.add(value.id);
  }

  for (const key of Object.keys(value)) {
    if (!TIER_ALLOWED_FIELDS.has(key)) {
      issues.push({ path: `${path}.${key}`, message: 'unknown tier field' });
    }
  }

  for (const field of TIER_NUMERIC_FIELDS) {
    if (field in value && !isFiniteNonNegative(value[field])) {
      issues.push({
        path: `${path}.${field}`,
        message: 'must be a finite non-negative number',
      });
    }
  }

  for (const field of TIER_BOOLEAN_FIELDS) {
    if (field in value && typeof value[field] !== 'boolean') {
      issues.push({ path: `${path}.${field}`, message: 'must be a boolean' });
    }
  }

  if ('unlocks' in value) {
    if (
      !Array.isArray(value.unlocks) ||
      value.unlocks.length === 0 ||
      !value.unlocks.every(isNonEmptyString)
    ) {
      issues.push({
        path: `${path}.unlocks`,
        message: 'must be a non-empty array of non-empty strings',
      });
    }
  }
}

export function validatePlatformsConfig(data: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isRecord(data)) {
    return { valid: false, issues: [{ path: '', message: 'config root must be an object' }] };
  }

  validateMeta(data, issues);

  if (!Array.isArray(data.platforms) || data.platforms.length === 0) {
    issues.push({ path: 'platforms', message: 'must be a non-empty array' });
    return { valid: false, issues };
  }

  const seenPlatformIds = new Set<string>();

  for (let i = 0; i < data.platforms.length; i++) {
    const platform = data.platforms[i];
    const path = `platforms[${i}]`;

    if (!isRecord(platform)) {
      issues.push({ path, message: 'must be an object' });
      continue;
    }

    if (!isValidId(platform.id)) {
      issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
    } else if (seenPlatformIds.has(platform.id)) {
      issues.push({ path: `${path}.id`, message: `duplicate platform id "${platform.id}"` });
    } else {
      seenPlatformIds.add(platform.id);
    }

    if (!isNonEmptyString(platform.name)) {
      issues.push({ path: `${path}.name`, message: 'must be a non-empty string' });
    }

    if (typeof platform.enabled !== 'boolean') {
      issues.push({ path: `${path}.enabled`, message: 'must be a boolean' });
    }

    if (!isRecord(platform.formats)) {
      issues.push({ path: `${path}.formats`, message: 'must be an object' });
    } else {
      for (const coreFormat of CORE_FORMATS) {
        if (!isFiniteNonNegative(platform.formats[coreFormat])) {
          issues.push({
            path: `${path}.formats.${coreFormat}`,
            message: 'must be a finite non-negative number',
          });
        }
      }
      for (const [key, multiplier] of Object.entries(platform.formats)) {
        if (!ALL_FORMATS.includes(key as FormatKey)) {
          issues.push({ path: `${path}.formats.${key}`, message: 'unknown format key' });
        } else if (
          !CORE_FORMATS.includes(key as CoreFormatKey) &&
          !isFiniteNonNegative(multiplier)
        ) {
          issues.push({
            path: `${path}.formats.${key}`,
            message: 'must be a finite non-negative number',
          });
        }
      }
    }

    validateAlgorithm(platform.algorithm, `${path}.algorithm`, issues);

    if (
      !Array.isArray(platform.audience) ||
      platform.audience.length === 0 ||
      !platform.audience.every(isNonEmptyString)
    ) {
      issues.push({
        path: `${path}.audience`,
        message: 'must be a non-empty array of non-empty strings',
      });
    }

    if (
      typeof platform.brandSafety !== 'string' ||
      !BRAND_SAFETY_LEVELS.includes(platform.brandSafety as BrandSafetyLevel)
    ) {
      issues.push({
        path: `${path}.brandSafety`,
        message: 'must be one of "low", "medium", "high"',
      });
    }

    if (!Array.isArray(platform.tiers) || platform.tiers.length === 0) {
      issues.push({ path: `${path}.tiers`, message: 'must be a non-empty array' });
    } else {
      const seenTierIds = new Set<string>();
      for (let t = 0; t < platform.tiers.length; t++) {
        validateTier(platform.tiers[t], `${path}.tiers[${t}]`, seenTierIds, issues);
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

export function validateBalancingConfig(
  data: unknown,
  knownPlatformIds?: readonly string[],
): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isRecord(data)) {
    return { valid: false, issues: [{ path: '', message: 'config root must be an object' }] };
  }

  validateMeta(data, issues);

  if (!isRecord(data.time)) {
    issues.push({ path: 'time', message: 'must be an object' });
  } else {
    if (!isPositiveInteger(data.time.slotsPerDay)) {
      issues.push({ path: 'time.slotsPerDay', message: 'must be a positive integer' });
    }
    if (!isPositiveInteger(data.time.daysPerWeek)) {
      issues.push({ path: 'time.daysPerWeek', message: 'must be a positive integer' });
    }
  }

  if (!isRecord(data.phase0)) {
    issues.push({ path: 'phase0', message: 'must be an object' });
    return { valid: false, issues };
  }

  const { initialResources, baseReach, graduation, equipmentTiers } = data.phase0;

  if (!isRecord(initialResources)) {
    issues.push({ path: 'phase0.initialResources', message: 'must be an object' });
  } else {
    for (const key of [
      'money',
      'energy',
      'trust',
      'brandReputation',
      'trendKnowledge',
      'burnoutThreshold',
    ]) {
      if (!isFiniteNonNegative(initialResources[key])) {
        issues.push({
          path: `phase0.initialResources.${key}`,
          message: 'must be a finite non-negative number',
        });
      }
    }
    if (!isFinitePositive(initialResources.maxEnergy)) {
      issues.push({
        path: 'phase0.initialResources.maxEnergy',
        message: 'must be a finite positive number',
      });
    } else if (
      isFiniteNonNegative(initialResources.energy) &&
      initialResources.energy > initialResources.maxEnergy
    ) {
      issues.push({
        path: 'phase0.initialResources.energy',
        message: 'must not exceed maxEnergy',
      });
    }
    if (
      isFinitePositive(initialResources.maxEnergy) &&
      isFiniteNonNegative(initialResources.burnoutThreshold) &&
      initialResources.burnoutThreshold >= initialResources.maxEnergy
    ) {
      issues.push({
        path: 'phase0.initialResources.burnoutThreshold',
        message: 'must be lower than maxEnergy',
      });
    }
    for (const boundedKey of ['trust', 'brandReputation'] as const) {
      const value = initialResources[boundedKey];
      if (isFiniteNonNegative(value) && value > 100) {
        issues.push({
          path: `phase0.initialResources.${boundedKey}`,
          message: 'must be between 0 and 100',
        });
      }
    }
  }

  if (!isRecord(baseReach)) {
    issues.push({ path: 'phase0.baseReach', message: 'must be an object' });
  } else {
    if (!isFiniteNonNegative(baseReach.startingFollowers)) {
      issues.push({
        path: 'phase0.baseReach.startingFollowers',
        message: 'must be a finite non-negative number',
      });
    }
    if (!isFiniteNonNegative(baseReach.initialViewersMin)) {
      issues.push({
        path: 'phase0.baseReach.initialViewersMin',
        message: 'must be a finite non-negative number',
      });
    }
    if (!isFiniteNonNegative(baseReach.initialViewersMax)) {
      issues.push({
        path: 'phase0.baseReach.initialViewersMax',
        message: 'must be a finite non-negative number',
      });
    } else if (
      isFiniteNonNegative(baseReach.initialViewersMin) &&
      baseReach.initialViewersMax < baseReach.initialViewersMin
    ) {
      issues.push({
        path: 'phase0.baseReach.initialViewersMax',
        message: 'must be greater than or equal to initialViewersMin',
      });
    }

    if (!isRecord(baseReach.byPlatform) || Object.keys(baseReach.byPlatform).length === 0) {
      issues.push({
        path: 'phase0.baseReach.byPlatform',
        message: 'must be a non-empty map of platform ids to positive numbers',
      });
    } else {
      for (const [platformId, reach] of Object.entries(baseReach.byPlatform)) {
        if (!isFinitePositive(reach)) {
          issues.push({
            path: `phase0.baseReach.byPlatform.${platformId}`,
            message: 'must be a finite positive number',
          });
        }
      }
      if (knownPlatformIds) {
        for (const platformId of knownPlatformIds) {
          if (!(platformId in baseReach.byPlatform)) {
            issues.push({
              path: `phase0.baseReach.byPlatform.${platformId}`,
              message: `missing base reach entry for platform "${platformId}"`,
            });
          }
        }
      }
    }
  }

  if (!isRecord(graduation)) {
    issues.push({ path: 'phase0.graduation', message: 'must be an object' });
  } else {
    if (!isPositiveInteger(graduation.targetFollowers)) {
      issues.push({
        path: 'phase0.graduation.targetFollowers',
        message: 'must be a positive integer',
      });
    }
    if (!isPositiveInteger(graduation.minStableDays)) {
      issues.push({
        path: 'phase0.graduation.minStableDays',
        message: 'must be a positive integer',
      });
    }
    if (typeof graduation.requireNiche !== 'boolean') {
      issues.push({
        path: 'phase0.graduation.requireNiche',
        message: 'must be a boolean',
      });
    }
  }

  if (!Array.isArray(equipmentTiers) || equipmentTiers.length === 0) {
    issues.push({ path: 'phase0.equipmentTiers', message: 'must be a non-empty array' });
  } else {
    const seenIds = new Set<string>();
    let previousLevel = -1;
    let previousCost = -1;
    let previousQuality = 0;

    for (let i = 0; i < equipmentTiers.length; i++) {
      const tier = equipmentTiers[i];
      const path = `phase0.equipmentTiers[${i}]`;
      if (!isRecord(tier)) {
        issues.push({ path, message: 'must be an object' });
        continue;
      }

      if (!isValidId(tier.id)) {
        issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
      } else if (seenIds.has(tier.id)) {
        issues.push({ path: `${path}.id`, message: `duplicate equipment id "${tier.id}"` });
      } else {
        seenIds.add(tier.id);
      }

      if (!isNonEmptyString(tier.nameKey)) {
        issues.push({ path: `${path}.nameKey`, message: 'must be a non-empty i18n key' });
      }

      if (typeof tier.level !== 'number' || !Number.isInteger(tier.level) || tier.level < 0) {
        issues.push({ path: `${path}.level`, message: 'must be a non-negative integer' });
      } else if (tier.level <= previousLevel) {
        issues.push({
          path: `${path}.level`,
          message: 'equipment tier levels must be strictly increasing',
        });
      } else {
        previousLevel = tier.level;
      }

      if (!isFiniteNonNegative(tier.cost)) {
        issues.push({ path: `${path}.cost`, message: 'must be a finite non-negative number' });
      } else if (i === 0 && tier.cost !== 0) {
        issues.push({ path: `${path}.cost`, message: 'starter equipment tier must have cost 0' });
      } else if (i > 0 && tier.cost <= previousCost) {
        issues.push({
          path: `${path}.cost`,
          message: 'equipment tier costs must be strictly increasing',
        });
      } else {
        previousCost = tier.cost;
      }

      if (!isFinitePositive(tier.qualityMultiplier)) {
        issues.push({
          path: `${path}.qualityMultiplier`,
          message: 'must be a finite positive number',
        });
      } else if (i > 0 && tier.qualityMultiplier <= previousQuality) {
        issues.push({
          path: `${path}.qualityMultiplier`,
          message: 'equipment qualityMultiplier must be strictly increasing',
        });
      } else {
        previousQuality = tier.qualityMultiplier;
      }

      if (
        typeof tier.minLiveQuality !== 'number' ||
        !Number.isFinite(tier.minLiveQuality) ||
        tier.minLiveQuality < 0 ||
        tier.minLiveQuality > 1
      ) {
        issues.push({
          path: `${path}.minLiveQuality`,
          message: 'must be a number between 0 and 1',
        });
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

function formatIssues(name: string, issues: ValidationIssue[]): string {
  return `Invalid ${name} config:\n${issues.map((i) => `  - ${i.path || '<root>'}: ${i.message}`).join('\n')}`;
}

export function assertPlatformsConfig(data: unknown): PlatformsConfig {
  const result = validatePlatformsConfig(data);
  if (!result.valid) {
    throw new Error(formatIssues('platforms', result.issues));
  }
  return data as PlatformsConfig;
}

export function assertBalancingConfig(
  data: unknown,
  knownPlatformIds?: readonly string[],
): BalancingConfig {
  const result = validateBalancingConfig(data, knownPlatformIds);
  if (!result.valid) {
    throw new Error(formatIssues('balancing', result.issues));
  }
  return data as BalancingConfig;
}
