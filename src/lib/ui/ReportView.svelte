<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<script lang="ts">
  import { game } from '$lib/state/game.svelte.js';
  import { t, tDynamic } from '$lib/utils/i18n.js';

  let report = $derived(game.latestReport);

  function formatSigned(value: number): string {
    return value > 0 ? `+${value}` : String(value);
  }
</script>

<section class="flex flex-col gap-5" aria-labelledby="report-heading">
  {#if !report}
    <div class="rounded-panel border border-line bg-surface p-8 text-center">
      <h2 id="report-heading" class="text-h1 font-semibold text-slate-100">
        {t('report.emptyTitle')}
      </h2>
      <p class="mt-2 text-body text-slate-400">{t('report.emptyBody')}</p>
      <button
        type="button"
        onclick={() => game.setView('planner')}
        class="mt-4 min-h-11 rounded-control bg-accent-strong px-5 py-2.5 text-label font-semibold text-white hover:bg-accent"
      >
        {t('overview.ctaPlan')}
      </button>
    </div>
  {:else}
    <div class="rounded-panel border border-line bg-surface p-5">
      <span
        class="rounded-full border border-accent/40 bg-accent/15 px-2.5 py-0.5 text-caption font-medium text-accent-soft"
      >
        {t('report.headlineBadge')}
      </span>
      <h2 id="report-heading" class="mt-2 text-display font-semibold text-slate-50">
        {t('report.title', { week: report.week, day: report.day })}
      </h2>

      <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div class="rounded-tile bg-surface-raised/60 p-3">
          <p class="text-caption text-slate-400">{t('report.deltaReach')}</p>
          <p class="mt-0.5 text-h1 font-semibold text-slate-100">{report.totalReach}</p>
        </div>
        <div class="rounded-tile bg-surface-raised/60 p-3">
          <p class="text-caption text-slate-400">{t('report.deltaFollowers')}</p>
          <p class="mt-0.5 text-h1 font-semibold text-success">+{report.followersGained}</p>
        </div>
        <div class="rounded-tile bg-surface-raised/60 p-3">
          <p class="text-caption text-slate-400">{t('report.deltaIncome')}</p>
          <p class="mt-0.5 text-h1 font-semibold text-accent-soft">
            {t('res.currencyValue', { amount: report.income })}
          </p>
        </div>
        <div class="rounded-tile bg-surface-raised/60 p-3">
          <p class="text-caption text-slate-400">{t('report.deltaEnergy')}</p>
          <p
            class="mt-0.5 text-h1 font-semibold {report.energyDelta >= 0
              ? 'text-success'
              : 'text-slate-100'}"
          >
            {formatSigned(report.energyDelta)}
          </p>
        </div>
        <div class="rounded-tile bg-surface-raised/60 p-3">
          <p class="text-caption text-slate-400">{t('report.deltaTrust')}</p>
          <p
            class="mt-0.5 text-h1 font-semibold {report.trustDelta < 0
              ? 'text-danger'
              : 'text-slate-100'}"
          >
            {formatSigned(report.trustDelta)}
          </p>
        </div>
        <div class="rounded-tile bg-surface-raised/60 p-3">
          <p class="text-caption text-slate-400">{t('report.deltaBurnout')}</p>
          <p
            class="mt-0.5 text-h1 font-semibold {report.burnoutDelta > 0
              ? 'text-warning'
              : 'text-success'}"
          >
            {formatSigned(report.burnoutDelta)}
          </p>
        </div>
      </div>

      <p
        class="mt-4 rounded-tile border border-line/70 bg-surface-sunken/70 px-3.5 py-2.5 text-caption text-slate-300"
      >
        <strong class="font-semibold text-accent-soft">{t('report.newsLabel')}:</strong>
        {tDynamic(report.newsKey)}
      </p>
    </div>

    <!-- Top-3 cause explanation -->
    <div class="rounded-panel border border-line bg-surface p-5">
      <h3 class="text-h1 font-semibold text-slate-100">{t('report.whyTitle')}</h3>
      <p class="mt-1 text-body text-slate-400">{t('report.whySubtitle')}</p>

      <ol class="mt-4 grid gap-3 sm:grid-cols-3">
        {#each report.topFactors as factor, i (factor.id)}
          <li
            class="rounded-tile border p-4 {factor.direction === 'positive'
              ? 'border-success/40 bg-emerald-950/20'
              : 'border-danger/40 bg-rose-950/20'}"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-caption font-semibold text-slate-400">#{i + 1}</span>
              <span
                class="text-caption font-semibold {factor.direction === 'positive'
                  ? 'text-success'
                  : 'text-danger'}"
              >
                {formatSigned(factor.impact)}
              </span>
            </div>
            <p class="mt-1 text-h2 font-semibold text-slate-100">{tDynamic(factor.labelKey)}</p>
            <p class="mt-1 text-caption text-slate-300">
              {tDynamic(factor.descriptionKey, { impact: Math.abs(factor.impact) })}
            </p>
          </li>
        {/each}
      </ol>
    </div>

    <!-- Motivational recap CTA -->
    <div
      class="rounded-panel border border-accent/50 bg-sky-950/30 p-5 sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <div class="space-y-1">
        <p class="text-h2 font-semibold text-accent-soft">{t('report.motivationTitle')}</p>
        <p class="text-body text-slate-100">
          {tDynamic(report.motivationKey, {
            equipment: report.motivationEquipmentKey ? tDynamic(report.motivationEquipmentKey) : '',
          })}
        </p>
      </div>

      <div class="mt-4 flex flex-wrap gap-2 sm:mt-0 sm:shrink-0">
        {#if game.milestones.readyToGraduate && !game.state.inWgHouse}
          <button
            type="button"
            onclick={() => game.setView('elevator')}
            class="min-h-11 rounded-control bg-success-strong px-4 py-2 text-label font-semibold text-white hover:bg-success"
          >
            {t('report.ctaElevator')}
          </button>
        {/if}
        {#if game.nextEquipment && game.state.resources.money >= game.nextEquipment.cost}
          <button
            type="button"
            onclick={() => game.setView('actions')}
            class="min-h-11 rounded-control border border-line bg-surface-raised px-4 py-2 text-label font-medium text-slate-100 hover:bg-slate-700"
          >
            {t('report.ctaUpgrade')}
          </button>
        {/if}
        <button
          type="button"
          onclick={() => game.setView('planner')}
          class="min-h-11 rounded-control bg-accent-strong px-5 py-2 text-label font-semibold text-white hover:bg-accent"
        >
          {t('report.ctaNextDay')}
        </button>
      </div>
    </div>

    <!-- Slot breakdown -->
    <div class="rounded-panel border border-line bg-surface p-5">
      <h3 class="text-h2 font-semibold text-slate-100">{t('report.slotsTitle')}</h3>
      <div class="mt-3 grid gap-2.5 sm:grid-cols-2">
        {#each report.slots as slot (slot.slotIndex)}
          <div class="rounded-tile border border-line/70 bg-surface-sunken/60 p-3 text-caption">
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold text-slate-100">
                {tDynamic(`time.slot.${slot.slotIndex}`)} · {tDynamic(`action.${slot.action}.name`)}
              </span>
              {#if slot.reach > 0}
                <span class="text-slate-300">{tDynamic(`platform.${slot.platformId}.name`)}</span>
              {/if}
            </div>
            <div class="mt-1.5 flex flex-wrap gap-3 text-slate-400">
              {#if slot.reach > 0}
                <span>{t('report.deltaReach')}: {slot.reach}</span>
                <span class="text-success">+{slot.followersGained}</span>
                <span class="text-accent-soft">
                  {t('res.currencyValue', { amount: slot.income })}
                </span>
              {/if}
              {#if slot.liveViewers !== null}
                <span>{t('res.avgViewers')}: {slot.liveViewers}</span>
              {/if}
              {#if slot.trendDelta > 0}
                <span class="text-accent-soft">+{slot.trendDelta} {t('res.trendKnowledge')}</span>
              {/if}
              <span>
                {t('res.energy')}: {formatSigned(slot.energyDelta)}
              </span>
            </div>
          </div>
        {/each}
      </div>
    </div>

    {#if game.weekSummary.daysPlayed >= 2}
      <div class="rounded-panel border border-line bg-surface p-4 text-body text-slate-300">
        <strong class="font-semibold text-slate-100">
          {t('report.weekRecapTitle', { week: game.weekSummary.week })}:
        </strong>
        {t('report.weekRecapBody', {
          days: game.weekSummary.daysPlayed,
          reach: game.weekSummary.totalReach,
          followers: game.weekSummary.totalFollowersGained,
          income: game.weekSummary.totalIncome,
        })}
      </div>
    {/if}
  {/if}
</section>
