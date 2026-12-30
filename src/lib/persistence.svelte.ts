// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

/**
 * Local persistence for Phase 0 game state using localStorage.
 *
 * Intentionally inert during SSR/prerender — browser check guarded.
 *
 * @see docs/architecture.md §5.4 — core/ stays browser/DOM free;
 *      this module lives in lib/ and may use browser APIs guarded by $app/environment.
 */

import { browser } from '$app/environment';
import type { Phase0State } from './core/phase0.js';

// --- localStorage helpers -------------------------------------------------

function getLocalStorageValue<T>(key: string): T | null {
  if (!browser) return null;
  try {
    const val = localStorage.getItem(key);
    return val ? (JSON.parse(val) as T) : null;
  } catch {
    return null;
  }
}

function setLocalStorageValue<T>(key: string, value: T): void {
  if (!browser) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

// --- Public API ----------------------------------------------------------

/**
 * Save the full Phase0 game state to localStorage.
 *
 * This function is browser-only and intentionally inert during SSR/prerender.
 */
export function saveGameState(state: Phase0State): void {
  if (!browser) return;
  setLocalStorageValue('current_game_save', state);
}

/**
 * Load the saved game state from localStorage.
 * Returns null if no saved state exists.
 */
export function loadGameState(): Phase0State | null {
  if (!browser) return null;
  const val = getLocalStorageValue<Phase0State>('current_game_save');
  if (val && 'seed' in val) {
    return JSON.parse(JSON.stringify(val)) as Phase0State;
  }
  return null;
}

/**
 * Clear the saved game state.
 */
export function clearGameState(): void {
  if (!browser) return;
  localStorage.removeItem('current_game_save');
}
