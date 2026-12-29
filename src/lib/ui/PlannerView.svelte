<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<script lang="ts">
  import {
    isContentAction,
    type Phase0ActionId,
    type PlatformId,
    type RiskLevel,
    type SlotWarning,
  } from '$lib/core/phase0.js';
  import { game } from '$lib/state/game.svelte.js';
  import { t, tDynamic } from '$lib/utils/i18n.js';

  const ACTION_OPTIONS: readonly Phase0ActionId[] = ['short', 'long', 'live', 'trend', 'pause'];

  const RISK_BADGE: Record<RiskLevel, string> = {
    low: 'border-success/40 bg-emerald-950/40 text-success',
    medium: 'border-warning/40 bg-amber-950/40 text-warning',
    high: 'border-danger/40 bg-rose-950/40 text-danger',
  };

  let slotEntries = $derived(
    game.state.currentPlan.map((slot, index) => ({
      slot,
      index,
      preview: game.slotPreviews[index]!,
      needsPlatform: isContentAction(slot.action),
    })),
  );

  function formatWarning(warning: SlotWarning): string {
    switch (warning.code) {
      case 'no_niche':
        return t('planner.warnNoNiche');
      case 'live_locked':
        return t('planner.warnLiveLocked', {
          threshold: warning.threshold ?? 0,
          platform: warning.platformId ? tDynamic(`platform.${warning.platformId}.name`) : '',
        });
      case 'saturation':
        return t('planner.warnSaturation');
      case 'low_energy':
        return t('planner.warnLowEnergy');
      case 'night_fatigue':
        return t('planner.warnNightFatigue');
    }
  }
</script>

<section class="flex flex-col gap-5" aria-labelledby="planner-heading">
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2 id="planner-heading" class="text-display font-semibold text-slate-50">
        {t('planner.title', { week: game.state.time.week, day: game.state.time.day })}
      </h2>
      <p class="mt-1 text-body text-slate-400">{t('planner.subtitle')}</p>
    </div>

    <div class="flex flex-wrap gap-2">
      {#if game.state.previousPlan}
        <button
          type="button"
          onclick={() => game.copyPreviousDay()}
          class="min-h-11 rounded-control border border-line bg-surface-raised px-4 py-2 text-label font-medium text-slate-200 hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none"
        >
          {t('planner.copyPrevious')}
        </button>
      {/if}
      <button
        type="button"
        onclick={() => game.runDay()}
        class="min-h-11 rounded-control bg-accent-strong px-5 py-2 text-label font-semibold text-white transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none"
      >
        {t('planner.simulateDay')}
      </button>
    </div>
  </div>

  <!-- Day check strip -->
  <div class="grid grid-cols-3 gap-3 rounded-panel border border-line bg-surface p-4">
    <div>
      <p class="text-caption text-slate-400">{t('planner.summaryTotalReach')}</p>
      <p class="mt-0.5 text-h1 font-semibold text-slate-100">{game.plannedTotalReach}</p>
    </div>
    <div>
      <p class="text-caption text-slate-400">{t('planner.summaryTotalIncome')}</p>
      <p class="mt-0.5 text-h1 font-semibold text-accent-soft">
        {t('res.currencyValue', { amount: game.plannedTotalIncome })}
      </p>
    </div>
    <div>
      <p class="text-caption text-slate-400">{t('planner.summaryEnergyEnd')}</p>
      <p
        class="mt-0.5 text-h1 font-semibold {game.plannedEnergyEnd < 20
          ? 'text-danger'
          : 'text-success'}"
      >
        {game.plannedEnergyEnd}
      </p>
    </div>
  </div>

  <!-- 4 Time Slots -->
  <div class="grid gap-4 md:grid-cols-2">
    {#each slotEntries as { slot, index, preview, needsPlatform } (index)}
      <article
        class="flex flex-col gap-3.5 rounded-panel border border-line bg-surface p-4"
        aria-label={tDynamic(`time.slot.${index}`)}
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="text-h2 font-semibold text-slate-100">
              {tDynamic(`time.slot.${index}`)}
            </h3>
            <p class="text-caption text-slate-400">{tDynamic(`time.slotHint.${index}`)}</p>
          </div>
          <span
            class="rounded-full border px-2.5 py-0.5 text-caption font-medium {RISK_BADGE[
              preview.risk
            ]}"
          >
            {t('planner.previewRisk')}: {tDynamic(`planner.risk.${preview.risk}`)}
          </span>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <label class="flex flex-col gap-1 text-caption text-slate-300">
            <span>{t('planner.actionLabel')}</span>
            <select
              value={slot.action}
              onchange={(e) =>
                game.setSlotAction(
                  index,
                  (e.currentTarget as HTMLSelectElement).value as Phase0ActionId,
                )}
              class="min-h-11 rounded-control border-line bg-surface-raised text-body text-slate-100 focus:border-accent focus:ring-accent"
            >
              {#each ACTION_OPTIONS as option (option)}
                <option value={option}>{tDynamic(`action.${option}.name`)}</option>
              {/each}
            </select>
          </label>

          <label class="flex flex-col gap-1 text-caption text-slate-300">
            <span>{t('planner.platformLabel')}</span>
            <select
              value={slot.platformId}
              disabled={!needsPlatform}
              onchange={(e) =>
                game.setSlotPlatform(
                  index,
                  (e.currentTarget as HTMLSelectElement).value as PlatformId,
                )}
              class="min-h-11 rounded-control border-line bg-surface-raised text-body text-slate-100 focus:border-accent focus:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {#each game.enabledPlatforms as platform (platform.id)}
                <option value={platform.id}>{platform.name}</option>
              {/each}
            </select>
          </label>
        </div>

        <p class="text-caption text-slate-400">{tDynamic(`action.${slot.action}.desc`)}</p>

        <div
          class="grid grid-cols-2 gap-2 rounded-tile border border-line/70 bg-surface-sunken/70 p-3 text-caption sm:grid-cols-4"
        >
          {#if needsPlatform}
            <div>
              <p class="text-slate-500">{t('planner.previewReach')}</p>
              <p class="font-semibold text-slate-100">
                {t('planner.previewReachRange', {
                  min: preview.minReach,
                  max: preview.maxReach,
                })}
              </p>
            </div>
            <div>
              <p class="text-slate-500">{t('planner.previewFollowers')}</p>
              <p class="font-semibold text-success">+{preview.expectedFollowers}</p>
            </div>
            <div>
              <p class="text-slate-500">{t('planner.previewIncome')}</p>
              <p class="font-semibold text-accent-soft">
                {t('res.currencyValue', { amount: preview.expectedIncome })}
              </p>
            </div>
            <div>
              <p class="text-slate-500">{t('planner.previewFactor')}</p>
              <p class="font-semibold text-slate-200">×{preview.formatFactor.toFixed(1)}</p>
            </div>
          {:else}
            <div>
              <p class="text-slate-500">{t('planner.previewEnergy')}</p>
              <p
                class="font-semibold {preview.energyDelta >= 0 ? 'text-success' : 'text-slate-200'}"
              >
                {preview.energyDelta >= 0 ? `+${preview.energyDelta}` : preview.energyDelta}
              </p>
            </div>
            <div>
              <p class="text-slate-500">{t('planner.previewTrend')}</p>
              <p class="font-semibold text-accent-soft">
                {preview.trendDelta > 0 ? `+${preview.trendDelta}` : '0'}
              </p>
            </div>
            <div class="col-span-2 flex items-center text-slate-400">
              {t('planner.noPlatform')}
            </div>
          {/if}
        </div>

        {#if preview.warnings.length > 0}
          <ul class="flex flex-col gap-1 text-caption text-warning">
            {#each preview.warnings as warning (warning.code)}
              <li class="rounded-control border border-warning/30 bg-amber-950/30 px-2.5 py-1">
                {formatWarning(warning)}
              </li>
            {/each}
          </ul>
        {/if}
      </article>
    {/each}
  </div>

  <div class="flex justify-end">
    <button
      type="button"
      onclick={() => game.runDay()}
      class="min-h-12 w-full rounded-control bg-accent-strong px-6 py-3 text-h2 font-semibold text-white transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none sm:w-auto"
    >
      {t('planner.simulateDay')}
    </button>
  </div>
</section>
