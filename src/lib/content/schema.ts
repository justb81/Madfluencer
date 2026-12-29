// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

export type ContentVersion = string;

/**
 * Format (Inhaltsformat).
 *
 * Siehe GDD §6.1 und §8 für das Konzept.
 */
export interface Format {
  id: string;
  title: string;
  tags: {
    topic: readonly string[];
    format: readonly string[];
    tone: readonly string[];
    depth: readonly string[];
    timeliness: readonly string[];
    sensitivity: readonly string[];
  };
  cost: {
    money: number;
    energy: number;
    timeSlots: number;
  };
  fatigue: number;
  risk: {
    controversy: number;
  };
}

/**
 * Zielgruppen-Cluster.
 *
 * Siehe GDD §6.1: Interessens-Tags mit Gewichten, Größe, Loyalität,
 * Werbetoleranz, Aktivitätsprofil.
 */
export interface Cluster {
  id: string;
  size: number;
  interests: Readonly<Record<string, number>>;
  loyalty: number;
  adTolerance: number;
  activity: Readonly<Record<string, number>>;
}

/**
 * Werbekunde (Brand/Advertiser).
 *
 * Siehe GDD §6.6: Werbekunden haben Zielcluster, Mindestreichweite,
 * Dauer, Marken-Sicherheitsanforderungen und Kennzeichnungsregeln.
 */
export interface Advertisement {
  id: string;
  name: string;
  targetClusters: readonly string[];
  minReach: number;
  durationWeeks: number;
  brandSafety: 'low' | 'medium' | 'high';
  labelingRequired: boolean;
}

/**
 * Ereignis (Narrativ-Ereignis).
 *
 * Siehe GDD §6.10: Ereignisse aus Datenpaketen mit Bedingungen,
 * Gewichten, Wahlmöglichkeiten und Folgen (Ketten möglich).
 */
export interface Event {
  id: string;
  title: string;
  conditions: {
    minReach?: number;
    requiredTags?: readonly string[];
    excludedTags?: readonly string[];
    minEnergy?: number;
    maxEnergy?: number;
  };
  weights: {
    controversy: number;
    popularity: number;
  };
  choices: readonly Choice[];
  consequences: Consequence;
}

export interface Choice {
  label: string;
  weight: number;
  consequences: Consequence;
}

export interface Consequence {
  reachChange: number;
  moneyChange: number;
  energyChange: number;
  trustChange?: number;
  reputationChange?: number;
  eventChainId?: string;
}

/**
 * Bewohner (WG-Bewohner).
 *
 * Siehe GDD §6.8: Jeder Bewohner hat 2–3 Kernthemen, Ton, Stammcluster,
 * Fähigkeiten, Persönlichkeitsmerkmale, Bedürfnisse.
 */
export interface Resident {
  id: string;
  name: string;
  themes: readonly string[];
  tone: string;
  cluster: string;
  skills: Readonly<Record<string, number>>;
  needs: Readonly<Record<string, number>>;
  personality: Readonly<Record<string, unknown>>;
}

/**
 * Manifest für Inhaltspakete.
 *
 * Siehe GDD §9.5: Name, Version, Autor, Lizenz, Abhängigkeiten.
 */
export interface ContentPackManifest {
  name: string;
  version: ContentVersion;
  author: string;
  license: string;
  dependencies?: readonly string[];
}

/**
 * Top-level content config, modelled after the platforms/balancing pattern.
 */
export interface ContentConfig extends VersionedConfigMeta {
  formats: readonly Format[];
  clusters: readonly Cluster[];
  advertisements: readonly Advertisement[];
  events: readonly Event[];
  residents: readonly Resident[];
}

/**
 * Metadata shared with platforms.json / balancing.json.
 */
export interface VersionedConfigMeta {
  version: string;
  asOf: string;
}

const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;
const AS_OF_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

function isValidId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9_-]*$/.test(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeTrim(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value;
}

/**
 * Validate format object.
 */
function validateFormat(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ path, message: 'must be an object' });
    return;
  }

  const fmt = value as Record<string, unknown>;

  if (!isValidId(fmt.id)) {
    issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
  }

  if (!isNonEmptyString(fmt.title)) {
    issues.push({ path: `${path}.title`, message: 'must be a non-empty string' });
  }

  const tags = fmt.tags as Record<string, unknown> | undefined;
  if (!tags || !isRecord(tags)) {
    issues.push({ path: `${path}.tags`, message: 'must be a tags object' });
  } else {
    const tagsAny = tags as Record<string, unknown>;
    for (const key of ['topic', 'format', 'tone', 'depth', 'timeliness', 'sensitivity'] as const) {
      if (!(key in tagsAny)) {
        issues.push({ path: `${path}.tags.${key}`, message: `missing required tag "${key}"` });
      } else {
        const arr = tagsAny[key];
        if (!Array.isArray(arr) || arr.length === 0) {
          issues.push({ path: `${path}.tags.${key}`, message: `must be a non-empty array` });
        } else {
          const allString = arr.every((item: unknown) => typeof item === 'string');
          if (!allString) {
            issues.push({
              path: `${path}.tags.${key}`,
              message: `must be a non-empty array of strings`,
            });
          } else {
            const nonEmpty = arr.every((item: unknown) => safeTrim(item).length > 0);
            if (!nonEmpty) {
              issues.push({
                path: `${path}.tags.${key}`,
                message: `must be a non-empty array of non-empty strings`,
              });
            }
          }
        }
      }
    }
  }

  const cost = fmt.cost as Record<string, unknown> | undefined;
  if (!cost) {
    issues.push({ path: `${path}.cost`, message: 'must be present' });
  } else {
    const costAny = cost as Record<string, unknown>;
    if (
      !('money' in costAny) ||
      typeof costAny.money !== 'number' ||
      !Number.isFinite(costAny.money) ||
      costAny.money < 0
    ) {
      issues.push({ path: `${path}.cost.money`, message: 'must be a finite non-negative number' });
    }
    if (
      !('energy' in costAny) ||
      typeof costAny.energy !== 'number' ||
      !Number.isFinite(costAny.energy) ||
      costAny.energy < 0
    ) {
      issues.push({ path: `${path}.cost.energy`, message: 'must be a finite non-negative number' });
    }
    if (
      !('timeSlots' in costAny) ||
      typeof costAny.timeSlots !== 'number' ||
      !Number.isFinite(costAny.timeSlots) ||
      costAny.timeSlots < 0
    ) {
      issues.push({
        path: `${path}.cost.timeSlots`,
        message: 'must be a finite non-negative number',
      });
    }
  }

  if (
    !('fatigue' in fmt) ||
    typeof fmt.fatigue !== 'number' ||
    !Number.isFinite(fmt.fatigue) ||
    fmt.fatigue < 0
  ) {
    issues.push({ path: `${path}.fatigue`, message: 'must be a finite non-negative number' });
  }

  if (!('risk' in fmt) || !isRecord(fmt.risk)) {
    issues.push({ path: `${path}.risk`, message: 'must be an object' });
  } else {
    const riskAny = fmt.risk as Record<string, unknown>;
    if (
      !('controversy' in riskAny) ||
      typeof riskAny.controversy !== 'number' ||
      !Number.isFinite(riskAny.controversy) ||
      riskAny.controversy < 0
    ) {
      issues.push({
        path: `${path}.risk.controversy`,
        message: 'must be a finite non-negative number',
      });
    }
  }
}

/**
 * Validate cluster object.
 */
function validateCluster(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ path, message: 'must be an object' });
    return;
  }

  const cluster = value as Record<string, unknown>;

  if (!isValidId(cluster.id)) {
    issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
  }

  if (
    !('size' in cluster) ||
    typeof cluster.size !== 'number' ||
    !Number.isFinite(cluster.size) ||
    cluster.size < 0
  ) {
    issues.push({ path: `${path}.size`, message: 'must be a finite non-negative number' });
  }

  if (!('interests' in cluster) || !isRecord(cluster.interests)) {
    issues.push({ path: `${path}.interests`, message: 'must be a interests object' });
  } else {
    const interestsAny = cluster.interests as Record<string, unknown>;
    for (const [key, val] of Object.entries(interestsAny)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
        issues.push({
          path: `${path}.interests.${key}`,
          message: 'must be a finite non-negative number',
        });
      }
    }
  }

  if (
    !('loyalty' in cluster) ||
    typeof cluster.loyalty !== 'number' ||
    !Number.isFinite(cluster.loyalty) ||
    cluster.loyalty < 0 ||
    cluster.loyalty > 1
  ) {
    issues.push({ path: `${path}.loyalty`, message: 'must be a number between 0 and 1' });
  }

  if (
    !('adTolerance' in cluster) ||
    typeof cluster.adTolerance !== 'number' ||
    !Number.isFinite(cluster.adTolerance) ||
    cluster.adTolerance < 0 ||
    cluster.adTolerance > 1
  ) {
    issues.push({ path: `${path}.adTolerance`, message: 'must be a number between 0 and 1' });
  }

  if (!('activity' in cluster) || !isRecord(cluster.activity)) {
    issues.push({ path: `${path}.activity`, message: 'must be an activity object' });
  } else {
    const activityAny = cluster.activity as Record<string, unknown>;
    const validDays = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'];
    for (const [key, val] of Object.entries(activityAny)) {
      if (!validDays.includes(key)) {
        issues.push({ path: `${path}.activity.${key}`, message: `invalid day key "${key}"` });
      } else if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
        issues.push({
          path: `${path}.activity.${key}`,
          message: 'must be a finite non-negative number',
        });
      }
    }
  }
}

/**
 * Validate advertisement object.
 */
function validateAdvertisement(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ path, message: 'must be an object' });
    return;
  }

  const ad = value as Record<string, unknown>;

  if (!isValidId(ad.id)) {
    issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
  }

  if (!isNonEmptyString(ad.name)) {
    issues.push({ path: `${path}.name`, message: 'must be a non-empty string' });
  }

  if (
    !Array.isArray(ad.targetClusters) ||
    ad.targetClusters.length === 0 ||
    !ad.targetClusters.every(isNonEmptyString)
  ) {
    issues.push({
      path: `${path}.targetClusters`,
      message: 'must be a non-empty array of non-empty strings',
    });
  }

  if (
    !('minReach' in ad) ||
    typeof ad.minReach !== 'number' ||
    !Number.isFinite(ad.minReach) ||
    ad.minReach < 0
  ) {
    issues.push({ path: `${path}.minReach`, message: 'must be a finite non-negative number' });
  }

  // durationWeeks - use type assertion since ad is Record<string, unknown>
  const dw = ad.durationWeeks as number;
  if (!Number.isInteger(dw) || dw < 1) {
    issues.push({ path: `${path}.durationWeeks`, message: 'must be a positive integer' });
  }

  // brandSafety - use type assertion since ad is Record<string, unknown>
  const bs = ad.brandSafety as 'low' | 'medium' | 'high';
  if (!['low', 'medium', 'high'].includes(bs)) {
    issues.push({ path: `${path}.brandSafety`, message: 'must be one of "low", "medium", "high"' });
  }

  if (!('labelingRequired' in ad) || typeof ad.labelingRequired !== 'boolean') {
    issues.push({ path: `${path}.labelingRequired`, message: 'must be a boolean' });
  }
}

/**
 * Validate event object.
 */
function validateEvent(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ path, message: 'must be an object' });
    return;
  }

  const event = value as Record<string, unknown>;

  if (!isValidId(event.id)) {
    issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
  }

  if (!isNonEmptyString(event.title)) {
    issues.push({ path: `${path}.title`, message: 'must be a non-empty string' });
  }

  const conditions = event.conditions as Record<string, unknown> | undefined;
  if (conditions && typeof conditions === 'object' && !Array.isArray(conditions)) {
    const conditionsAny = conditions as Record<string, unknown>;
    if (
      'minReach' in conditionsAny &&
      (typeof conditionsAny.minReach !== 'number' ||
        !Number.isFinite(conditionsAny.minReach) ||
        conditionsAny.minReach < 0)
    ) {
      issues.push({
        path: `${path}.conditions.minReach`,
        message: 'must be a finite non-negative number',
      });
    }
    if ('requiredTags' in conditionsAny && !Array.isArray(conditionsAny.requiredTags)) {
      issues.push({ path: `${path}.conditions.requiredTags`, message: 'must be an array' });
    }
    if ('excludedTags' in conditionsAny && !Array.isArray(conditionsAny.excludedTags)) {
      issues.push({ path: `${path}.conditions.excludedTags`, message: 'must be an array' });
    }
    if (
      'minEnergy' in conditionsAny &&
      (typeof conditionsAny.minEnergy !== 'number' ||
        !Number.isFinite(conditionsAny.minEnergy) ||
        conditionsAny.minEnergy < 0)
    ) {
      issues.push({
        path: `${path}.conditions.minEnergy`,
        message: 'must be a finite non-negative number',
      });
    }
    if (
      'maxEnergy' in conditionsAny &&
      (typeof conditionsAny.maxEnergy !== 'number' ||
        !Number.isFinite(conditionsAny.maxEnergy) ||
        conditionsAny.maxEnergy < 0)
    ) {
      issues.push({
        path: `${path}.conditions.maxEnergy`,
        message: 'must be a finite non-negative number',
      });
    }
  } else if (conditions !== undefined && conditions !== null) {
    issues.push({ path: `${path}.conditions`, message: 'must be an object if present' });
  }

  if (!('weights' in event) || !isRecord(event.weights)) {
    issues.push({ path: `${path}.weights`, message: 'must be an object' });
  } else {
    const weightsAny = event.weights as Record<string, unknown>;
    if (
      !('controversy' in weightsAny) ||
      typeof weightsAny.controversy !== 'number' ||
      !Number.isFinite(weightsAny.controversy)
    ) {
      issues.push({
        path: `${path}.weights.controversy`,
        message: 'must be a finite non-negative number',
      });
    }
    if (
      !('popularity' in weightsAny) ||
      typeof weightsAny.popularity !== 'number' ||
      !Number.isFinite(weightsAny.popularity)
    ) {
      issues.push({
        path: `${path}.weights.popularity`,
        message: 'must be a finite non-negative number',
      });
    }
  }

  if (!('choices' in event) || !Array.isArray(event.choices) || event.choices.length === 0) {
    issues.push({ path: `${path}.choices`, message: 'must be a non-empty array' });
  } else {
    for (let i = 0; i < event.choices.length; i++) {
      const choice = event.choices[i];
      const choicePath = `${path}.choices[${i}]`;
      if (!isRecord(choice)) {
        issues.push({ path: choicePath, message: 'must be an object' });
        continue;
      }
      const c = choice as Record<string, unknown>;
      if (!isNonEmptyString(c.label)) {
        issues.push({ path: `${choicePath}.label`, message: 'must be a non-empty string' });
      }
      if (
        !('weight' in c) ||
        typeof c.weight !== 'number' ||
        !Number.isFinite(c.weight) ||
        c.weight < 0
      ) {
        issues.push({
          path: `${choicePath}.weight`,
          message: 'must be a finite non-negative number',
        });
      }
      if (!('consequences' in c) || !isRecord(c.consequences)) {
        issues.push({ path: `${choicePath}.consequences`, message: 'must be an object' });
      } else {
        const cons = c.consequences as Record<string, unknown>;
        if (!('reachChange' in cons)) {
          issues.push({
            path: `${choicePath}.consequences.reachChange`,
            message: 'must have reachChange',
          });
        } else if (typeof cons.reachChange !== 'number' || !Number.isFinite(cons.reachChange)) {
          issues.push({
            path: `${choicePath}.consequences.reachChange`,
            message: 'must be a finite number',
          });
        }
        if (
          !('moneyChange' in cons) ||
          typeof cons.moneyChange !== 'number' ||
          !Number.isFinite(cons.moneyChange)
        ) {
          issues.push({
            path: `${choicePath}.consequences.moneyChange`,
            message: 'must be a finite number',
          });
        }
        if (
          !('energyChange' in cons) ||
          typeof cons.energyChange !== 'number' ||
          !Number.isFinite(cons.energyChange)
        ) {
          issues.push({
            path: `${choicePath}.consequences.energyChange`,
            message: 'must be a finite number',
          });
        }
        if (
          'trustChange' in cons &&
          (typeof cons.trustChange !== 'number' || !Number.isFinite(cons.trustChange))
        ) {
          issues.push({
            path: `${choicePath}.consequences.trustChange`,
            message: 'must be a finite number',
          });
        }
        if (
          'reputationChange' in cons &&
          (typeof cons.reputationChange !== 'number' || !Number.isFinite(cons.reputationChange))
        ) {
          issues.push({
            path: `${choicePath}.consequences.reputationChange`,
            message: 'must be a finite number',
          });
        }
      }
    }
  }
}

/**
 * Validate resident object.
 */
function validateResident(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isRecord(value)) {
    issues.push({ path, message: 'must be an object' });
    return;
  }

  const resident = value as Record<string, unknown>;

  if (!isValidId(resident.id)) {
    issues.push({ path: `${path}.id`, message: 'must be a lowercase slug id' });
  }

  if (!isNonEmptyString(resident.name)) {
    issues.push({ path: `${path}.name`, message: 'must be a non-empty string' });
  }

  if (
    !Array.isArray(resident.themes) ||
    resident.themes.length === 0 ||
    !resident.themes.every(isNonEmptyString)
  ) {
    issues.push({
      path: `${path}.themes`,
      message: 'must be a non-empty array of non-empty strings',
    });
  }

  if (!isNonEmptyString(resident.tone)) {
    issues.push({ path: `${path}.tone`, message: 'must be a non-empty string' });
  }

  if (!isValidId(resident.cluster)) {
    issues.push({ path: `${path}.cluster`, message: 'must be a lowercase slug id' });
  }

  if (!isRecord(resident.skills)) {
    issues.push({ path: `${path}.skills`, message: 'must be a skills object' });
  } else {
    const skillsAny = resident.skills as Record<string, unknown>;
    for (const [key, val] of Object.entries(skillsAny)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
        issues.push({
          path: `${path}.skills.${key}`,
          message: 'must be a finite non-negative number',
        });
      }
    }
  }

  if (!isRecord(resident.needs)) {
    issues.push({ path: `${path}.needs`, message: 'must be a needs object' });
  } else {
    const needsAny = resident.needs as Record<string, unknown>;
    for (const [key, val] of Object.entries(needsAny)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
        issues.push({
          path: `${path}.needs.${key}`,
          message: 'must be a finite non-negative number',
        });
      }
    }
  }

  if (!isRecord(resident.personality)) {
    issues.push({ path: `${path}.personality`, message: 'must be an object' });
  }
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export function validateContentConfig(data: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isRecord(data)) {
    return { valid: false, issues: [{ path: '', message: 'config root must be an object' }] };
  }

  // Validate version and asOf meta (required, matching platforms.json / balancing.json)
  if (typeof data.version !== 'string' || !SEMVER_PATTERN.test(data.version)) {
    issues.push({ path: 'version', message: 'must match semver format X.Y.Z' });
  }
  if (typeof data.asOf !== 'string' || !AS_OF_PATTERN.test(data.asOf)) {
    issues.push({ path: 'asOf', message: 'must match YYYY-MM format with month 01-12' });
  }

  if (!Array.isArray(data.formats)) {
    issues.push({ path: 'formats', message: 'must be a non-empty array' });
  } else {
    for (let i = 0; i < data.formats.length; i++) {
      validateFormat(data.formats[i], `formats[${i}]`, issues);
    }
  }

  if (!Array.isArray(data.clusters)) {
    issues.push({ path: 'clusters', message: 'must be a non-empty array' });
  } else {
    for (let i = 0; i < data.clusters.length; i++) {
      validateCluster(data.clusters[i], `clusters[${i}]`, issues);
    }
  }

  if (!Array.isArray(data.advertisements)) {
    issues.push({ path: 'advertisements', message: 'must be an array' });
  } else {
    for (let i = 0; i < data.advertisements.length; i++) {
      validateAdvertisement(data.advertisements[i], `advertisements[${i}]`, issues);
    }
  }

  if (!Array.isArray(data.events)) {
    issues.push({ path: 'events', message: 'must be an array' });
  } else {
    for (let i = 0; i < data.events.length; i++) {
      validateEvent(data.events[i], `events[${i}]`, issues);
    }
  }

  if (!Array.isArray(data.residents)) {
    issues.push({ path: 'residents', message: 'must be an array' });
  } else {
    for (let i = 0; i < data.residents.length; i++) {
      validateResident(data.residents[i], `residents[${i}]`, issues);
    }
  }

  return { valid: issues.length === 0, issues };
}

function formatIssues(name: string, issues: ValidationIssue[]): string {
  return `Invalid ${name} config:\n${issues.map((i) => `  - ${i.path || '<root>'}: ${i.message}`).join('\n')}`;
}

export function assertContentConfig(data: unknown): ContentConfig {
  const result = validateContentConfig(data);
  if (!result.valid) {
    throw new Error(formatIssues('content', result.issues));
  }
  return data as ContentConfig;
}
