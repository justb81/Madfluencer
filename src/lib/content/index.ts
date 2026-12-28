// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import rawPacks from './packs.json';
import {
  assertContentConfig,
  validateContentConfig,
  type ContentConfig,
  type Format,
  type Cluster,
  type Advertisement,
  type Event,
  type Choice,
  type Consequence,
  type Resident,
  type ContentVersion,
} from './schema.js';

export const contentConfig = assertContentConfig(rawPacks);

export {
  validateContentConfig,
  assertContentConfig,
  type ContentConfig,
  type Format,
  type Cluster,
  type Advertisement,
  type Event,
  type Choice,
  type Consequence,
  type Resident,
  type ContentVersion,
};
