// SPDX-FileCopyrightText: 2026 Bastian Rang and contributors
// SPDX-License-Identifier: Apache-2.0

/**
 * Svelte 5 runes state singleton bridging the pure Phase 0 simulation core (`src/lib/core/phase0.ts`)
 * and the UI views (`docs/architecture.md` §8.1).
 *
 * Intentionally inert during SSR/prerender — no browser/DOM calls run at module top-level.
 */

import {
  copyPreviousPlan,
  createPhase0State,
  enterWgHouse,
  getCurrentEquipment,
  getEnabledPlatforms,
  getEquipmentTiers,
  getMilestones,
  getNextEquipment,
  getStarterClusters,
  getWeekSummary,
  getWgFloors,
  getWgResidents,
  previewAllSlots,
  selectNiche,
  setSlotAction,
  setSlotPlatform,
  simulateDay,
  upgradeEquipment,
  type DayReport,
  type Phase0ActionId,
  type Phase0State,
  type PlatformId,
} from '$lib/core/phase0.js';
import { toast } from '$lib/state/toast.svelte.js';
import { t, tDynamic } from '$lib/utils/i18n.js';
import { loadGameState, saveGameState } from '$lib/persistence.svelte.js';

export type GameView = 'overview' | 'planner' | 'actions' | 'report' | 'elevator';

class GameStore {
  state = $state<Phase0State>(createPhase0State(42));
  activeView = $state<GameView>('overview');

  readonly enabledPlatforms = getEnabledPlatforms();
  readonly starterClusters = getStarterClusters();
  readonly equipmentTiers = getEquipmentTiers();
  readonly wgResidents = getWgResidents();

  slotPreviews = $derived(previewAllSlots(this.state));
  currentEquipment = $derived(getCurrentEquipment(this.state));
  nextEquipment = $derived(getNextEquipment(this.state));
  milestones = $derived(getMilestones(this.state));
  weekSummary = $derived(getWeekSummary(this.state));
  wgFloors = $derived(getWgFloors(this.state));
  latestReport = $derived<DayReport | null>(
    this.state.history.length > 0 ? this.state.history[this.state.history.length - 1]! : null,
  );
  plannedTotalReach = $derived(
    this.slotPreviews.reduce((sum, preview) => sum + preview.expectedReach, 0),
  );
  plannedTotalIncome = $derived(
    this.slotPreviews.reduce((sum, preview) => sum + preview.expectedIncome, 0),
  );
  plannedEnergyEnd = $derived.by(() => {
    const raw =
      this.state.resources.energy +
      this.slotPreviews.reduce((sum, preview) => sum + preview.energyDelta, 0);
    return Math.max(0, Math.min(this.state.resources.maxEnergy, Math.round(raw)));
  });

  setView(view: GameView): void {
    this.activeView = view;
  }

  setSlotAction(slotIndex: number, action: Phase0ActionId): void {
    this.state = setSlotAction(this.state, slotIndex, action);
  }

  setSlotPlatform(slotIndex: number, platformId: PlatformId): void {
    this.state = setSlotPlatform(this.state, slotIndex, platformId);
  }

  copyPreviousDay(): void {
    if (!this.state.previousPlan) return;
    this.state = copyPreviousPlan(this.state);
    toast.info(t('toast.copiedPlan'));
  }

  chooseNiche(clusterId: string): void {
    const prev = this.state.nicheId;
    const next = selectNiche(this.state, clusterId);
    if (next === this.state || next.nicheId === prev) return;
    this.state = next;
    toast.success(t('toast.nicheSelected', { name: tDynamic(`cluster.${clusterId}.name`) }));
  }

  buyNextEquipment(): void {
    const prevLevel = this.state.equipmentLevel;
    const next = upgradeEquipment(this.state);
    if (next === this.state || next.equipmentLevel === prevLevel) return;
    this.state = next;
    const active = getCurrentEquipment(next);
    toast.success(t('toast.equipmentBought', { name: tDynamic(active.nameKey) }));
  }

  runDay(): void {
    const wasReady = getMilestones(this.state).readyToGraduate;
    const next = simulateDay(this.state);
    this.state = next;
    this.activeView = 'report';
    const report = next.history[next.history.length - 1];
    if (report) {
      toast.success(
        t('toast.daySimulated', { day: report.dayNumber, followers: report.followersGained }),
      );
    }
    if (!wasReady && getMilestones(next).readyToGraduate) {
      toast.info(t('toast.graduationReady'));
    }
  }

  moveIntoWgHouse(): void {
    const next = enterWgHouse(this.state);
    if (next === this.state) return;
    this.state = next;
    this.activeView = 'elevator';
    toast.success(t('toast.enteredWg'));
  }

  reset(seed?: number): void {
    const nextSeed = seed ?? this.state.seed + 1;
    this.state = createPhase0State(nextSeed);
    this.activeView = 'overview';
    toast.info(t('toast.newRun'));
  }

  async loadFromStorage(): Promise<void> {
    const loaded = await loadGameState();
    if (loaded) {
      this.state = loaded;
      this.activeView = 'overview';
      toast.success(t('toast.loadedSave'));
    } else {
      toast.info(t('toast.noSaveFound'));
    }
  }

  saveToStorage(): void {
    saveGameState(this.state);
    toast.success(t('toast.saveCreated'));
  }
}

/** App-wide Phase 0 game state singleton. */
export const game = new GameStore();
