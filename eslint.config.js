// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0
import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

export default defineConfig(
  includeIgnoreFile(gitignorePath),
  // Custom rule configurations
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^rng$', varsIgnorePattern: '^rng$' }],
    },
  },
  js.configs.recommended,
  ts.configs.recommended,
  svelte.configs.recommended,
  prettier,
  svelte.configs.prettier,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
      // see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
      'no-undef': 'off',
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        extraFileExtensions: ['.svelte'],
        parser: ts.parser,
      },
    },
  },
  {
    files: ['src/lib/core/**/*.{ts,js}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'svelte',
              message: 'src/lib/core/ must not import Svelte (docs/architecture.md §5.4).',
            },
          ],
          patterns: [
            {
              group: [
                'svelte/*',
                '$app/*',
                '$env/*',
                '$lib/ui',
                '$lib/ui/*',
                '$lib/state',
                '$lib/state/*',
                '**/ui',
                '**/ui/*',
                '**/state',
                '**/state/*',
                '*.svelte',
                '**/*.svelte',
                '*.svelte.ts',
                '**/*.svelte.ts',
                '*.svelte.js',
                '**/*.svelte.js',
              ],
              message:
                'src/lib/core/ must stay free of Svelte, SvelteKit runtime, UI, and state imports (docs/architecture.md §5.4).',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        ...[
          'window',
          'document',
          'navigator',
          'localStorage',
          'sessionStorage',
          'indexedDB',
          'location',
          'history',
          'screen',
          'fetch',
          'XMLHttpRequest',
          'WebSocket',
          'HTMLElement',
          'Element',
          'Node',
          'Document',
          'Window',
          'Event',
          'CustomEvent',
          'EventTarget',
          'requestAnimationFrame',
          'cancelAnimationFrame',
          'matchMedia',
          'alert',
          'confirm',
          'prompt',
          'setTimeout',
          'setInterval',
          'clearTimeout',
          'clearInterval',
        ].map((name) => ({
          name,
          message: `src/lib/core/ must not use browser/DOM global "${name}" (docs/architecture.md §5.4).`,
        })),
      ],
      'no-restricted-properties': [
        'error',
        ...[
          'window',
          'document',
          'navigator',
          'localStorage',
          'sessionStorage',
          'indexedDB',
          'location',
          'history',
          'fetch',
        ].map((property) => ({
          object: 'globalThis',
          property,
          message: `src/lib/core/ must not access browser/DOM API "globalThis.${property}" (docs/architecture.md §5.4).`,
        })),
      ],
    },
  },
  {
    // Override or add rule settings here, such as:
    // 'svelte/button-has-type': 'error'
    rules: {},
  },
);
