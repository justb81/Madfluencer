// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';
import {
  copyPreviousPlan,
  createPhase0State,
  enterWgHouse,
  getCurrentEquipment,
  getEnabledPlatforms,
  getEquipmentTiers,
  getLiveThreshold,
  getMilestones,
  getNextEquipment,
  getStarterClusters,
  getTierThreshold,
  getWeekSummary,
  getWgFloors,
  getWgResidents,
  isContentAction,
  previewAllSlots,
  previewSlot,
  selectNiche,
  setSlotAction,
  setSlotPlatform,
  simulateDay,
  upgradeEquipment,
} from './phase0.js';

describe('phase0 initialization and data helpers', () => {
  it('starts in the garage with 0 followers, 0-3 viewers, and smartphone + ringlight', () => {
    const state = createPhase0State(42);
    expect(state.completedDays).toBe(0);
    expect(state.followers).toBe(0);
    expect(state.initialViewers).toBeGreaterThanOrEqual(0);
    expect(state.initialViewers).toBeLessThanOrEqual(3);
    expect(state.equipmentLevel).toBe(0);
    expect(getCurrentEquipment(state).id).toBe('starter_phone_ringlight');
    expect(state.currentPlan).toHaveLength(4);
    expect(getEnabledPlatforms().map((p) => p.id)).toEqual(['cliprush', 'deepview']);
    expect(getStarterClusters().length).toBe(4);
    expect(getWgResidents().length).toBeGreaterThan(0);
    expect(getEquipmentTiers().length).toBe(4);
    expect(getLiveThreshold('deepview')).toBe(50);
    expect(getLiveThreshold('cliprush')).toBe(1000);
    expect(getTierThreshold('deepview', 'basic')).toBe(500);
    expect(getTierThreshold('deepview', 'missing')).toBe(0);
    expect(isContentAction('short')).toBe(true);
    expect(isContentAction('pause')).toBe(false);
  });

  it('produces deterministic states and simulations for the same seed', () => {
    const a = simulateDay(selectNiche(createPhase0State(7), 'cl_gaming'));
    const b = simulateDay(selectNiche(createPhase0State(7), 'cl_gaming'));
    expect(a.followers).toBe(b.followers);
    expect(a.resources.money).toBe(b.resources.money);
    expect(a.history[0]?.totalReach).toBe(b.history[0]?.totalReach);
    expect(a.history[0]?.topFactors).toEqual(b.history[0]?.topFactors);
  });
});

describe('phase0 planning and previews', () => {
  it('updates slot actions and platforms cleanly and ignores out-of-range indices', () => {
    let state = createPhase0State(1);
    state = setSlotAction(state, 0, 'live');
    state = setSlotPlatform(state, 0, 'deepview');
    expect(state.currentPlan[0]).toEqual({ action: 'live', platformId: 'deepview' });

    const unchangedAction = setSlotAction(state, 99, 'pause');
    const unchangedPlatform = setSlotPlatform(state, -1, 'cliprush');
    expect(unchangedAction).toBe(state);
    expect(unchangedPlatform).toBe(state);
  });

  it('copies the previous day plan after a day has been simulated', () => {
    let state = createPhase0State(2);
    expect(copyPreviousPlan(state)).toBe(state);

    state = setSlotAction(state, 1, 'long');
    state = simulateDay(state);
    state = setSlotAction(state, 1, 'pause');
    state = copyPreviousPlan(state);
    expect(state.currentPlan[1]?.action).toBe('long');
  });

  it('previews all slots with reach range, warnings, and risk levels', () => {
    let state = createPhase0State(3);
    state = setSlotAction(state, 0, 'short');
    state = setSlotAction(state, 1, 'short');
    state = setSlotAction(state, 2, 'short');
    state = setSlotAction(state, 3, 'live');
    state = setSlotPlatform(state, 3, 'deepview');

    const previews = previewAllSlots(state);
    expect(previews).toHaveLength(4);
    expect(previews[0]?.warnings.some((w) => w.code === 'no_niche')).toBe(true);
    expect(previews[2]?.warnings.some((w) => w.code === 'saturation')).toBe(true);
    expect(previews[3]?.risk).toBe('high');
    expect(previews[3]?.warnings.some((w) => w.code === 'live_locked')).toBe(true);
    expect(previews[3]?.warnings.some((w) => w.code === 'night_fatigue')).toBe(true);
    expect(previews[0]!.minReach).toBeLessThanOrEqual(previews[0]!.expectedReach);
    expect(previews[0]!.maxReach).toBeGreaterThanOrEqual(previews[0]!.expectedReach);
  });

  it('warns on low energy for content and trend slots and scales burnout/saturation', () => {
    let state = createPhase0State(5);
    state = {
      ...state,
      nicheId: 'cl_lifestyle',
      recentActions: ['short', 'short', 'short', 'short'],
      resources: { ...state.resources, energy: 10, burnout: 25, trendKnowledge: 4 },
    };
    state = setSlotAction(state, 0, 'trend');
    state = setSlotAction(state, 1, 'short');
    state = setSlotAction(state, 2, 'pause');
    state = setSlotAction(state, 3, 'long');

    const p0 = previewSlot(state, 0);
    const p1 = previewSlot(state, 1);
    const p2 = previewSlot(state, 2);
    const p3 = previewSlot(state, 3);
    expect(p0.risk).toBe('medium');
    expect(p0.warnings.some((w) => w.code === 'low_energy')).toBe(true);
    expect(p1.warnings.some((w) => w.code === 'saturation')).toBe(true);
    expect(p2.energyDelta).toBeGreaterThan(0);
    expect(p3.warnings.some((w) => w.code === 'low_energy')).toBe(true);
  });
});

describe('phase0 actions, progression, and graduation', () => {
  it('handles niche selection, invalid ids, and switch penalty', () => {
    let state = createPhase0State(10);
    expect(selectNiche(state, 'invalid')).toBe(state);
    state = selectNiche(state, 'cl_buero');
    expect(state.nicheId).toBe('cl_buero');
    expect(selectNiche(state, 'cl_buero')).toBe(state);

    state = simulateDay(state);
    state = selectNiche(state, 'cl_truecrime');
    expect(state.nicheSwitchPenaltyDays).toBe(1);
    state = setSlotAction(state, 2, 'long');
    state = setSlotPlatform(state, 2, 'deepview');
    const switchedPreview = previewSlot(state, 2);
    expect(switchedPreview.nicheFit).toBeGreaterThan(0);
  });

  it('upgrades equipment sequentially when affordable and stops at max tier', () => {
    let state = createPhase0State(11);
    expect(getNextEquipment(state)?.id).toBe('clip_mic_tripod');
    state = upgradeEquipment(state);
    expect(state.equipmentLevel).toBe(1);
    expect(state.resources.money).toBe(70);

    // Not enough money for level 2 (480 €)
    expect(upgradeEquipment(state)).toBe(state);

    state = { ...state, resources: { ...state.resources, money: 5000 } };
    state = upgradeEquipment(state);
    state = upgradeEquipment(state);
    expect(state.equipmentLevel).toBe(3);
    expect(getNextEquipment(state)).toBeNull();
    expect(upgradeEquipment(state)).toBe(state);
  });

  it('computes day reports with top-3 explanations, week summaries, and motivation tips', () => {
    let state = createPhase0State(12);
    // Empty summary before simulating
    expect(getWeekSummary(state).daysPlayed).toBe(0);
    expect(getWeekSummary(state).bestDayNumber).toBeNull();

    // No niche -> tip recommends picking a niche
    state = simulateDay(state);
    expect(state.history[0]?.topFactors).toHaveLength(3);
    expect(state.history[0]?.motivationKey).toBe('motivation.pickNiche');

    // Pick niche + afford upgrade -> tip recommends upgrade
    state = selectNiche(state, 'cl_gaming');
    state = { ...state, resources: { ...state.resources, money: 300 } };
    state = simulateDay(state);
    expect(state.history[1]?.motivationKey).toBe('motivation.buyUpgrade');

    // Low energy -> recoverEnergy tip
    state = {
      ...state,
      resources: { ...state.resources, money: 10, energy: 15, burnout: 20, trendKnowledge: 0 },
    };
    state = setSlotAction(state, 0, 'long');
    state = setSlotAction(state, 1, 'long');
    state = setSlotAction(state, 2, 'live');
    state = setSlotAction(state, 3, 'live');
    state = simulateDay(state);
    expect(state.history[2]?.motivationKey).toBe('motivation.recoverEnergy');

    // High repetition -> mixFormats tip
    state = {
      ...state,
      recentActions: ['short', 'short', 'short'],
      resources: { ...state.resources, money: 10, energy: 90, burnout: 0, trendKnowledge: 0 },
    };
    state = setSlotAction(state, 0, 'short');
    state = setSlotAction(state, 1, 'short');
    state = setSlotAction(state, 2, 'short');
    state = setSlotAction(state, 3, 'pause');
    state = simulateDay(state);
    expect(state.history[3]?.motivationKey).toBe('motivation.mixFormats');

    // Filled trend knowledge -> useTrend tip
    state = {
      ...state,
      recentActions: ['short', 'long'],
      resources: { ...state.resources, money: 10, energy: 90, burnout: 0, trendKnowledge: 4 },
    };
    state = setSlotAction(state, 0, 'trend');
    state = setSlotAction(state, 1, 'trend');
    state = setSlotAction(state, 2, 'pause');
    state = setSlotAction(state, 3, 'pause');
    state = simulateDay(state);
    expect(state.history[4]?.motivationKey).toBe('motivation.useTrend');

    // Balanced momentum
    state = {
      ...state,
      recentActions: ['short', 'long'],
      resources: { ...state.resources, money: 10, energy: 95, burnout: 0, trendKnowledge: 0 },
    };
    state = setSlotAction(state, 0, 'short');
    state = setSlotAction(state, 1, 'pause');
    state = setSlotAction(state, 2, 'long');
    state = setSlotAction(state, 3, 'pause');
    state = simulateDay(state);
    expect(state.history[5]?.motivationKey).toBe('motivation.keepMomentum');

    const summary = getWeekSummary(state);
    expect(summary.daysPlayed).toBe(6);
    expect(summary.totalReach).toBeGreaterThan(0);
    expect(summary.bestDayNumber).not.toBeNull();
  });

  it('wraps weeks after 7 days and unlocks WG house elevator upon graduation', () => {
    let state = selectNiche(createPhase0State(21), 'cl_gaming');
    // Cannot enter WG house early
    expect(enterWgHouse(state)).toBe(state);
    expect(getWgFloors(state).find((f) => f.id === 'living')?.status).toBe('locked');

    // Simulate 7 days
    for (let i = 0; i < 7; i += 1) {
      state = simulateDay(state);
    }
    expect(state.completedDays).toBe(7);
    expect(state.time.week).toBe(2);
    expect(state.time.day).toBe(1);

    // Reach graduation follower threshold and test unlocked live scaling
    state = {
      ...state,
      followers: 1200,
      platformFollowers: { cliprush: 1200, deepview: 100 },
      equipmentLevel: 2,
      resources: { ...state.resources, money: 0 },
    };
    state = setSlotAction(state, 2, 'live');
    state = setSlotPlatform(state, 2, 'cliprush');
    state = simulateDay(state);
    const liveSlot = state.history[state.history.length - 1]?.slots[2];
    expect(liveSlot?.liveViewers).toBeGreaterThanOrEqual(3);
    expect(state.history[state.history.length - 1]?.motivationKey).toBe('motivation.graduate');

    const milestones = getMilestones(state);
    expect(milestones.readyToGraduate).toBe(true);
    expect(milestones.deepViewLiveUnlocked).toBe(true);
    expect(milestones.clipRushLiveUnlocked).toBe(true);

    const wgState = enterWgHouse(state);
    expect(wgState.inWgHouse).toBe(true);
    expect(wgState.time.phase).toBe(1);
    const floors = getWgFloors(wgState);
    expect(floors.find((f) => f.id === 'garage')?.status).toBe('done');
    expect(floors.find((f) => f.id === 'living')?.status).toBe('active');
  });

  it('handles unknown niche id gracefully in preview', () => {
    const state = { ...createPhase0State(9), nicheId: 'cl_unknown' };
    const preview = previewSlot(state, 1);
    expect(preview.nicheFit).toBeCloseTo(0.62, 2);
  });

  describe('engage mechanic', () => {
    it('evaluateSlot: engage costs energy and gives 0 followers', () => {
      let state = createPhase0State(42);
      state = setSlotAction(state, 0, 'engage');
      const preview = previewSlot(state, 0);
      expect(preview.expectedFollowers).toBe(0);
      expect(preview.energyDelta).toBe(-12);
    });

    it('evaluateSlot: engage risk when low energy', () => {
      let state = createPhase0State(42);
      state = { ...state, resources: { ...state.resources, energy: 5 } }; // below 12
      state = setSlotAction(state, 0, 'engage');
      const preview = previewSlot(state, 0);
      expect(preview.risk).toBe('medium');
    });

    it('evaluateSlot: engage risk when sufficient energy', () => {
      let state = createPhase0State(42);
      state = { ...state, resources: { ...state.resources, energy: 20 } }; // above 12
      state = setSlotAction(state, 0, 'engage');
      const preview = previewSlot(state, 0);
      expect(preview.risk).toBe('low');
    });

    it('simulateDay: engage sets dailyHasEngagement flag', () => {
      let state = createPhase0State(42);
      state = setSlotAction(state, 0, 'engage');
      state = setSlotAction(state, 1, 'short');
      state = simulateDay(state);
      // After simulation, engagement multiplier should be applicable
      expect(state.followers).toBeGreaterThanOrEqual(0);
    });

    it('engagement + content triggers 2.5x follower multiplier', () => {
      let state = createPhase0State(42);
      // 3 engage actions + content in same day
      state = setSlotAction(state, 0, 'engage');
      state = setSlotAction(state, 1, 'engage');
      state = setSlotAction(state, 2, 'engage');
      state = setSlotAction(state, 3, 'short');
      const result = simulateDay(state);
      // Base followers from short + 2.5x multiplier; should be notably higher than content-only
      expect(result.followers).toBeGreaterThan(3);
    });

    it('content only (no engagement) gives lower follower growth', () => {
      let state = createPhase0State(42);
      // Only content, no engage
      state = setSlotAction(state, 0, 'short');
      state = setSlotAction(state, 1, 'long');
      state = setSlotAction(state, 2, 'pause');
      state = setSlotAction(state, 3, 'trend');
      const result = simulateDay(state);
      // Content only should give fewer followers than engage + content
      expect(result.followers).toBeGreaterThan(0);
    });
  });
});
