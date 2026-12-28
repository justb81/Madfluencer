// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

/**
 * Deterministic, UI- and DOM-free simulation core (see `docs/architecture.md` §5.4).
 *
 * Modules added here (starting with Issue #7: seeded PRNG, time model, and resources)
 * must not import Svelte, SvelteKit runtime helpers, UI/state modules, or browser/DOM APIs.
 * ESLint enforces this boundary for `src/lib/core/**`.
 */

export {};
