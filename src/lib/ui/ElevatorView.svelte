<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<script lang="ts">
  import { game } from '$lib/state/game.svelte.js';
  import { t, tDynamic } from '$lib/utils/i18n.js';
</script>

<section class="flex flex-col gap-5" aria-labelledby="elevator-heading">
  <div class="rounded-panel border border-line bg-surface p-5">
    <h2 id="elevator-heading" class="text-display font-semibold text-slate-50">
      {t('elevator.title')}
    </h2>
    <p class="mt-1 text-body text-slate-300">{t('elevator.subtitle')}</p>

    {#if game.state.inWgHouse}
      <div
        class="mt-4 rounded-tile border border-success/40 bg-emerald-950/30 px-4 py-3 text-body text-success"
      >
        {t('elevator.unlockedBanner')}
      </div>
    {:else if game.milestones.readyToGraduate}
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onclick={() => game.moveIntoWgHouse()}
          class="min-h-11 rounded-control bg-success-strong px-5 py-2.5 text-label font-semibold text-white hover:bg-success"
        >
          {t('elevator.enterButton')}
        </button>
        <button
          type="button"
          onclick={() => game.setView('planner')}
          class="min-h-11 rounded-control border border-line px-4 py-2.5 text-label font-medium text-slate-200 hover:bg-surface-raised"
        >
          {t('elevator.keepPlaying')}
        </button>
      </div>
    {:else}
      <div
        class="mt-4 rounded-tile border border-warning/40 bg-amber-950/25 px-4 py-3 text-caption text-warning"
      >
        {t('elevator.lockedHint')}
      </div>
    {/if}
  </div>

  <!-- Accessible floor directory (Aufzug-Menü) -->
  <ol class="flex flex-col gap-2.5" aria-label={t('elevator.title')}>
    {#each game.wgFloors as floor (floor.id)}
      <li
        class="flex items-center justify-between gap-4 rounded-panel border p-4 {floor.status ===
        'active'
          ? 'border-accent/50 bg-surface'
          : floor.status === 'done'
            ? 'border-success/40 bg-emerald-950/20'
            : 'border-line bg-surface/50 opacity-75'}"
      >
        <div class="flex items-center gap-3.5">
          <div
            class="flex size-10 shrink-0 items-center justify-center rounded-control border font-mono text-label font-semibold {floor.status ===
            'active'
              ? 'border-accent bg-accent/15 text-accent-soft'
              : floor.status === 'done'
                ? 'border-success bg-success/15 text-success'
                : 'border-line bg-surface-raised text-slate-400'}"
          >
            {floor.level}
          </div>
          <div>
            <p class="text-h2 font-semibold text-slate-100">
              {tDynamic(`elevator.floor.${floor.id}.label`)}
            </p>
            <p class="text-caption text-slate-400">
              {tDynamic(`elevator.floor.${floor.id}.desc`)}
            </p>
          </div>
        </div>

        <span
          class="shrink-0 rounded-full border px-2.5 py-0.5 text-caption font-medium {floor.status ===
          'active'
            ? 'border-accent/40 text-accent-soft'
            : floor.status === 'done'
              ? 'border-success/40 text-success'
              : 'border-line text-slate-400'}"
        >
          {#if floor.status === 'locked'}
            {t('elevator.floor.status.locked', { version: floor.version ?? '0.2' })}
          {:else}
            {tDynamic(`elevator.floor.status.${floor.status}`)}
          {/if}
        </span>
      </li>
    {/each}
  </ol>

  <!-- Starter residents teaser -->
  <div class="rounded-panel border border-line bg-surface p-5">
    <h3 class="text-h2 font-semibold text-slate-100">{t('elevator.residentsTitle')}</h3>
    <div class="mt-3 grid gap-3 sm:grid-cols-3">
      {#each game.wgResidents as resident (resident.id)}
        <div class="rounded-tile border border-line/70 bg-surface-raised/50 p-3.5">
          <p class="text-h2 font-semibold text-slate-100">{resident.name}</p>
          <p class="mt-0.5 text-caption text-accent-soft">{resident.tone}</p>
          <div class="mt-2 flex flex-wrap gap-1.5">
            {#each resident.themes as theme (theme)}
              <span class="rounded bg-surface-sunken px-2 py-0.5 text-caption text-slate-300">
                {theme}
              </span>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>

  <div class="flex flex-wrap gap-3">
    <button
      type="button"
      onclick={() => game.setView('planner')}
      class="min-h-11 rounded-control bg-accent-strong px-4 py-2 text-label font-semibold text-white hover:bg-accent"
    >
      {t('elevator.keepPlaying')}
    </button>
    <button
      type="button"
      onclick={() => game.reset()}
      class="min-h-11 rounded-control border border-line px-4 py-2 text-label font-medium text-slate-200 hover:bg-surface-raised"
    >
      {t('elevator.startFresh')}
    </button>
  </div>
</section>
