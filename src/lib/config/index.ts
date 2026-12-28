// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import rawBalancing from './balancing.json';
import rawPlatforms from './platforms.json';
import { assertBalancingConfig, assertPlatformsConfig } from './schema.js';

export const platformsConfig = assertPlatformsConfig(rawPlatforms);
export const balancingConfig = assertBalancingConfig(
  rawBalancing,
  platformsConfig.platforms.map((platform) => platform.id),
);

export * from './schema.js';
