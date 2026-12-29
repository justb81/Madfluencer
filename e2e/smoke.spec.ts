// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0
import { expect, test } from '@playwright/test';

// Smoke coverage for the playable Phase 0 (Garage) prototype:
// hydration, niche selection, equipment upgrade, day planning, simulation,
// report with Top-3 explanations, and WG elevator view — with zero console errors.

test('phase 0 prototype runs a complete day cycle without console errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  // Start / Dashboard
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Madfluencer');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Willkommen in der Garage.' }),
  ).toBeVisible();
  await expect(page.getByText('Setup: Smartphone + Ringlicht')).toBeVisible();

  // Actions: pick a niche and buy the first equipment upgrade (180 € of 250 €)
  await page.getByRole('tab', { name: 'Aktionen' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Aktionen & Setup' })).toBeVisible();
  await page.getByRole('button', { name: 'Nische wählen' }).first().click();
  await expect(page.getByText('Nische gewählt: Gaming & Retro')).toBeVisible();

  await page.getByRole('button', { name: 'Kaufen (180 €)' }).click();
  await expect(page.getByText('Neues Setup aktiv: Clip-Mikro + Stativ')).toBeVisible();

  // Planner: configure slots and verify live preview updates
  await page.getByRole('tab', { name: 'Planer' }).click();
  await expect(
    page.getByRole('heading', { level: 2, name: /Tagesplaner · Woche 1, Tag 1/ }),
  ).toBeVisible();

  const eveningCard = page.getByRole('article', { name: 'Abend' });
  await eveningCard.getByLabel('Aktion').selectOption('short');
  await eveningCard.getByLabel('Plattform').selectOption('cliprush');
  await expect(eveningCard.getByText('×1.5')).toBeVisible();

  // Simulate Day 1 -> lands on Auswertung
  await page.getByRole('button', { name: 'Tag simulieren' }).first().click();
  await expect(
    page.getByRole('heading', { level: 2, name: /Auswertung · Woche 1, Tag 1/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: 'Warum war der Tag so?' }),
  ).toBeVisible();

  const factorItems = page.locator('ol li');
  await expect(factorItems).toHaveCount(3);

  // Motivational CTA jumps straight back into Day 2 planning
  await page.getByRole('button', { name: 'Nächsten Tag planen' }).click();
  await expect(
    page.getByRole('heading', { level: 2, name: /Tagesplaner · Woche 1, Tag 2/ }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vortag kopieren' })).toBeVisible();

  // WG-Haus elevator preview is accessible
  await page.getByRole('tab', { name: 'WG-Aufzug' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Aufzug · WG-Haus' })).toBeVisible();
  await expect(page.getByText('Keller · Garage')).toBeVisible();
  await expect(page.getByText('Alex')).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('tab navigation supports keyboard arrows and mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const overviewTab = page.getByRole('tab', { name: 'Übersicht' });
  await overviewTab.focus();
  await overviewTab.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Planer' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { level: 2, name: /Tagesplaner/ })).toBeVisible();
});
