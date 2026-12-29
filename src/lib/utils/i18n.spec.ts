// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';
import { getLocale, setLocale, t, tDynamic } from './i18n.js';

describe('i18n helper', () => {
  it('defaults to German locale', () => {
    expect(getLocale()).toBe('de');
    setLocale('de');
    expect(getLocale()).toBe('de');
  });

  it('translates static keys and interpolates parameters', () => {
    expect(t('app.title')).toBe('Madfluencer');
    expect(t('time.weekDay', { week: 1, day: 3 })).toBe('Woche 1 · Tag 3');
    expect(t('res.currencyValue', { amount: 250 })).toBe('250 €');
  });

  it('leaves unmatched placeholders intact', () => {
    expect(t('time.weekDay', { week: 2 })).toBe('Woche 2 · Tag {day}');
  });

  it('translates dynamic config keys and falls back to raw key', () => {
    expect(tDynamic('equipment.starterPhoneRinglight')).toBe('Smartphone + Ringlicht');
    expect(tDynamic('time.weekDay', { week: 1, day: 2 })).toBe('Woche 1 · Tag 2');
    expect(tDynamic('time.weekDay', { week: 1 })).toBe('Woche 1 · Tag {day}');
    expect(tDynamic('unknown.missing.key')).toBe('unknown.missing.key');
  });
});
