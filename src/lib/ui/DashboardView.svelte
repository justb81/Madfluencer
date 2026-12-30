<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<script lang="ts">
  import { game } from '$lib/state/game.svelte.js';
  import { t, tDynamic } from '$lib/utils/i18n.js';

  let graduationPercent = $derived(
    Math.min(100, Math.round((game.state.followers / game.milestones.graduationFollowers) * 100)),
  );
  let stableDaysPercent = $derived(
    Math.min(
      100,
      Math.round((game.state.completedDays / game.milestones.graduationStableDays) * 100),
    ),
  );
  let deepViewLivePercent = $derived(
    Math.min(
      100,
      Math.round(
        (game.state.platformFollowers.deepview / game.milestones.deepViewLiveThreshold) * 100,
      ),
    ),
  );
  let deepViewBasicPercent = $derived(
    Math.min(
      100,
      Math.round(
        (game.state.platformFollowers.deepview / game.milestones.deepViewBasicThreshold) * 100,
      ),
    ),
  );
  let clipRushLivePercent = $derived(
    Math.min(
      100,
      Math.round(
        (game.state.platformFollowers.cliprush / game.milestones.clipRushLiveThreshold) * 100,
      ),
    ),
  );
  let maxRecentReach = $derived(
    Math.max(1, ...game.weekSummary.recentReports.map((report) => report.totalReach)),
  );
  let nicheLabel = $derived(
    game.state.nicheId
      ? t('overview.nicheCurrent', { name: tDynamic(`cluster.${game.state.nicheId}.name`) })
      : t('overview.nicheMissing'),
  );
</script>

<section class="flex flex-col gap-5" aria-labelledby="overview-heading">
  {#if game.milestones.readyToGraduate && !game.state.inWgHouse}
    <div
      class="rounded-panel border border-success/50 bg-emerald-950/40 p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <div class="space-y-1">
        <p class="text-h2 font-semibold text-success">{t('overview.readyToGraduateTitle')}</p>
        <p class="text-body text-slate-200">{t('overview.readyToGraduateBody')}</p>
      </div>
      <button
        type="button"
        onclick={() => game.setView('elevator')}
        class="mt-3 min-h-11 shrink-0 rounded-control bg-success-strong px-4 py-2 text-label font-semibold text-white hover:bg-success sm:mt-0"
      >
        {t('overview.ctaElevator')}
      </button>
    </div>
  {/if}

  <div class="rounded-panel border border-line bg-surface p-5">
    <div class="flex flex-wrap items-center gap-2 text-caption">
      <span
        class="rounded-full border border-accent/40 bg-accent/15 px-2.5 py-0.5 font-medium text-accent-soft"
      >
        {game.state.inWgHouse ? t('time.phase1') : t('time.phase0')}
      </span>
      <span class="rounded-full border border-line bg-surface-raised px-2.5 py-0.5 text-slate-300">
        {t('time.weekDay', { week: game.state.time.week, day: game.state.time.day })}
      </span>
      <span class="rounded-full border border-line bg-surface-raised px-2.5 py-0.5 text-slate-400">
        {t('app.seedLabel', { seed: game.state.seed })}
      </span>
    </div>

    <h2 id="overview-heading" class="mt-3 text-display font-semibold text-slate-50">
      {game.state.inWgHouse ? t('overview.headlineWg') : t('overview.headline')}
    </h2>
    <p class="mt-2 max-w-2xl text-body text-slate-300">
      {t('overview.intro', { viewers: game.state.initialViewers })}
    </p>

    <div class="mt-4 flex flex-wrap gap-2 text-caption">
      <span class="rounded-control border border-line bg-surface-raised px-2.5 py-1 text-slate-200">
        {t('overview.equipmentCurrent', { name: tDynamic(game.currentEquipment.nameKey) })}
      </span>
      <span
        class="rounded-control border px-2.5 py-1 {game.state.nicheId
          ? 'border-success/40 bg-emerald-950/30 text-success'
          : 'border-warning/40 bg-amber-950/30 text-warning'}"
      >
        {nicheLabel}
      </span>
    </div>

    <div class="mt-5 flex flex-wrap gap-3">
      <button
        type="button"
        onclick={() => game.setView('planner')}
        class="min-h-11 rounded-control bg-accent-strong px-5 py-2.5 text-label font-semibold text-white transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none"
      >
        {t('overview.ctaPlan')}
      </button>
      <button
        type="button"
        onclick={() => game.setView('actions')}
        class="min-h-11 rounded-control border border-line bg-surface-raised px-4 py-2.5 text-label font-medium text-slate-100 transition hover:border-line-strong hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none"
      >
        {t('overview.ctaActions')}
      </button>
      {#if game.latestReport}
        <button
          type="button"
          onclick={() => game.setView('report')}
          class="min-h-11 rounded-control border border-line px-4 py-2.5 text-label font-medium text-slate-200 transition hover:bg-surface-raised focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none"
        >
          {t('overview.ctaReport')}
        </button>
      {/if}
    </div>
  </div>

  <!-- Resources grid -->
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
    <div class="rounded-tile border border-line bg-surface p-3.5">
      <p class="text-caption text-slate-400">{t('res.trust')}</p>
      <p class="mt-1 text-h1 font-semibold text-slate-100">
        {t('res.percentValue', { amount: game.state.resources.trust })}
      </p>
      <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken">
        <div
          class="h-full rounded-full bg-accent transition-all"
          style="width: {game.state.resources.trust}%"
        ></div>
      </div>
    </div>

    <div class="rounded-tile border border-line bg-surface p-3.5">
      <p class="text-caption text-slate-400">{t('res.burnout')}</p>
      <p
        class="mt-1 text-h1 font-semibold {game.state.resources.burnout >= 15
          ? 'text-danger'
          : 'text-slate-100'}"
      >
        {t('res.percentValue', { amount: Math.round(game.state.resources.burnout) })}
      </p>
      <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken">
        <div
          class="h-full rounded-full transition-all {game.state.resources.burnout >= 15
            ? 'bg-danger-strong'
            : 'bg-warning-strong'}"
          style="width: {Math.min(100, game.state.resources.burnout)}%"
        ></div>
      </div>
    </div>

    <div class="rounded-tile border border-line bg-surface p-3.5">
      <p class="text-caption text-slate-400">{t('res.trendKnowledge')}</p>
      <p class="mt-1 text-h1 font-semibold text-accent-soft">
        {game.state.resources.trendKnowledge}
      </p>
      <p class="mt-1 text-caption text-slate-500">ClipRush / DeepView</p>
    </div>

    <div class="rounded-tile border border-line bg-surface p-3.5">
      <p class="text-caption text-slate-400">{t('res.reputation')}</p>
      <p class="mt-1 text-h1 font-semibold text-slate-100">
        {t('res.percentValue', { amount: game.state.resources.brandReputation })}
      </p>
      <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken">
        <div
          class="h-full rounded-full bg-success transition-all"
          style="width: {game.state.resources.brandReputation}%"
        ></div>
      </div>
    </div>
  </div>

  <!-- Milestones & weekly summary -->
  <div class="grid gap-4 lg:grid-cols-2">
    <div class="rounded-panel border border-line bg-surface p-5">
      <h3 class="text-h2 font-semibold text-slate-100">{t('overview.milestonesTitle')}</h3>
      <div class="mt-4 flex flex-col gap-3.5">
        <div>
          <div class="flex items-center justify-between text-caption">
            <span class="text-slate-200">
              {t('overview.milestoneGraduation', {
                current: game.state.followers,
                target: game.milestones.graduationFollowers,
              })}
            </span>
            <span class="font-medium text-accent-soft">{graduationPercent}%</span>
          </div>
          <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-sunken">
            <div
              class="h-full rounded-full bg-accent transition-all"
              style="width: {graduationPercent}%"
            ></div>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between text-caption">
            <span class="text-slate-200">
              {t('overview.milestoneStableDays', {
                current: game.state.completedDays,
                target: game.milestones.graduationStableDays,
              })}
            </span>
            <span class="font-medium text-slate-300">{stableDaysPercent}%</span>
          </div>
          <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-sunken">
            <div
              class="h-full rounded-full bg-success transition-all"
              style="width: {stableDaysPercent}%"
            ></div>
          </div>
        </div>

        <div class="flex items-center justify-between rounded-tile bg-surface-raised/60 px-3 py-2">
          <span class="text-caption text-slate-200">{t('overview.milestoneNiche')}</span>
          <span
            class="text-caption font-semibold {game.milestones.hasNiche
              ? 'text-success'
              : 'text-warning'}"
          >
            {game.milestones.hasNiche ? t('overview.milestoneDone') : t('overview.milestoneOpen')}
          </span>
        </div>

        <div class="grid gap-2.5 pt-1 sm:grid-cols-3">
          <div class="rounded-tile border border-line bg-surface-sunken/70 p-2.5">
            <p class="text-caption text-slate-400">{t('overview.milestoneDeepViewLive')}</p>
            <p class="mt-1 text-label font-semibold text-slate-100">{deepViewLivePercent}%</p>
            <div class="mt-1 h-1 overflow-hidden rounded-full bg-slate-800">
              <div class="h-full bg-accent-soft" style="width: {deepViewLivePercent}%"></div>
            </div>
          </div>
          <div class="rounded-tile border border-line bg-surface-sunken/70 p-2.5">
            <p class="text-caption text-slate-400">{t('overview.milestoneDeepViewBasic')}</p>
            <p class="mt-1 text-label font-semibold text-slate-100">{deepViewBasicPercent}%</p>
            <div class="mt-1 h-1 overflow-hidden rounded-full bg-slate-800">
              <div class="h-full bg-accent-soft" style="width: {deepViewBasicPercent}%"></div>
            </div>
          </div>
          <div class="rounded-tile border border-line bg-surface-sunken/70 p-2.5">
            <p class="text-caption text-slate-400">{t('overview.milestoneClipRushLive')}</p>
            <p class="mt-1 text-label font-semibold text-slate-100">{clipRushLivePercent}%</p>
            <div class="mt-1 h-1 overflow-hidden rounded-full bg-slate-800">
              <div class="h-full bg-success" style="width: {clipRushLivePercent}%"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="rounded-panel border border-line bg-surface p-5">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-h2 font-semibold text-slate-100">
          {t('overview.weekSummaryTitle', { days: game.weekSummary.daysPlayed })}
        </h3>
        {#if game.state.completedDays > 0}
          <div class="flex gap-2">
            <button
              type="button"
              onclick={() => game.saveToStorage()}
              class="hover:bg-success-100 hover:text-success-200 min-h-8 rounded-control border border-success px-2.5 py-1 text-caption text-success"
              title={t('toast.saveCreated')}
            >
              {t('overview.saveGame')}
            </button>
            <button
              type="button"
              onclick={() => game.loadFromStorage()}
              class="border-info text-info hover:bg-info-100 hover:text-info-200 min-h-8 rounded-control border px-2.5 py-1 text-caption"
              title={t('toast.noSaveFound')}
            >
              {t('overview.loadGame')}
            </button>
          </div>
        {/if}
      </div>

      {#if game.weekSummary.daysPlayed === 0}
        <p class="mt-4 text-body text-slate-400">{t('overview.weekSummaryEmpty')}</p>
      {:else}
        <div class="mt-4 grid grid-cols-2 gap-3">
          <div class="rounded-tile bg-surface-raised/60 p-3">
            <p class="text-caption text-slate-400">{t('overview.weekReach')}</p>
            <p class="mt-1 text-h1 font-semibold text-slate-100">
              {game.weekSummary.totalReach}
            </p>
          </div>
          <div class="rounded-tile bg-surface-raised/60 p-3">
            <p class="text-caption text-slate-400">{t('overview.weekFollowers')}</p>
            <p class="mt-1 text-h1 font-semibold text-success">
              +{game.weekSummary.totalFollowersGained}
            </p>
          </div>
          <div class="rounded-tile bg-surface-raised/60 p-3">
            <p class="text-caption text-slate-400">{t('overview.weekIncome')}</p>
            <p class="mt-1 text-h1 font-semibold text-accent-soft">
              {t('res.currencyValue', { amount: game.weekSummary.totalIncome })}
            </p>
          </div>
          <div class="rounded-tile bg-surface-raised/60 p-3">
            <p class="text-caption text-slate-400">{t('overview.weekTopDay')}</p>
            <p class="mt-1 text-h1 font-semibold text-slate-100">
              {t('time.dayCount', { day: game.weekSummary.bestDayNumber ?? 1 })}
            </p>
          </div>
        </div>

        <div class="mt-4">
          <p class="text-caption text-slate-400">{t('overview.recentReachLabel')}</p>
          <div class="mt-2 flex h-24 items-end gap-2" role="list">
            {#each game.weekSummary.recentReports as report (report.dayNumber)}
              <div
                class="flex flex-1 flex-col items-center justify-end gap-1"
                role="listitem"
                aria-label="{t('time.dayCount', { day: report.dayNumber })}: {report.totalReach}"
              >
                <div
                  class="w-full rounded-t bg-accent/80 transition-all hover:bg-accent-soft"
                  style="height: {Math.max(
                    8,
                    Math.round((report.totalReach / maxRecentReach) * 76),
                  )}px"
                  title="{t('time.dayCount', { day: report.dayNumber })}: {report.totalReach}"
                ></div>
                <span class="text-[11px] text-slate-400">T{report.dayNumber}</span>
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  </div>
</section>
