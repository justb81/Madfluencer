<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<script lang="ts">
  import { base } from '$app/paths';
  import { game, type GameView } from '$lib/state/game.svelte.js';
  import { windowChrome } from '$lib/state/windowChrome.svelte.js';
  import ActionsView from '$lib/ui/ActionsView.svelte';
  import DashboardView from '$lib/ui/DashboardView.svelte';
  import ElevatorView from '$lib/ui/ElevatorView.svelte';
  import PlannerView from '$lib/ui/PlannerView.svelte';
  import ReportView from '$lib/ui/ReportView.svelte';
  import { t } from '$lib/utils/i18n.js';

  const NAV_ITEMS: ReadonlyArray<{ id: GameView; labelKey: Parameters<typeof t>[0] }> = [
    { id: 'overview', labelKey: 'nav.overview' },
    { id: 'planner', labelKey: 'nav.planner' },
    { id: 'actions', labelKey: 'nav.actions' },
    { id: 'report', labelKey: 'nav.report' },
    { id: 'elevator', labelKey: 'nav.elevator' },
  ];

  let tabButtons = $state<Array<HTMLButtonElement | null>>([]);

  function handleTabKeydown(event: KeyboardEvent, currentIndex: number): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + delta + NAV_ITEMS.length) % NAV_ITEMS.length;
    const nextItem = NAV_ITEMS[nextIndex];
    if (nextItem) {
      game.setView(nextItem.id);
      tabButtons[nextIndex]?.focus();
    }
  }
</script>

<header
  class="app-header sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur"
  data-wco={windowChrome.visible}
>
  <div class="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
    <div class="app-header-no-drag flex items-center gap-2.5">
      <img src="{base}/pwa-icon.svg" alt="" class="size-7" />
      <div class="leading-tight">
        <h1 class="text-h1 font-semibold text-slate-100">{t('app.title')}</h1>
        <p class="text-caption text-slate-400">
          {game.state.inWgHouse ? t('app.subtitleWg') : t('app.subtitle')}
        </p>
      </div>
    </div>

    <!-- Compact persistent resource strip -->
    <div
      class="app-header-no-drag hidden items-center gap-4 text-caption sm:flex"
      aria-live="polite"
    >
      <div>
        <span class="text-slate-400">{t('res.followers')}:</span>
        <strong class="ml-1 font-semibold text-slate-100">{game.state.followers}</strong>
      </div>
      <div>
        <span class="text-slate-400">{t('res.avgViewers')}:</span>
        <strong class="ml-1 font-semibold text-slate-100">{game.state.avgViewers}</strong>
      </div>
      <div>
        <span class="text-slate-400">{t('res.money')}:</span>
        <strong class="ml-1 font-semibold text-accent-soft">
          {t('res.currencyValue', { amount: game.state.resources.money })}
        </strong>
      </div>
      <div>
        <span class="text-slate-400">{t('res.energy')}:</span>
        <strong
          class="ml-1 font-semibold {game.state.resources.energy < 25
            ? 'text-danger'
            : 'text-success'}"
        >
          {t('res.fractionValue', {
            current: game.state.resources.energy,
            max: game.state.resources.maxEnergy,
          })}
        </strong>
      </div>
    </div>
  </div>

  <!-- Mobile compact resource bar -->
  <div
    class="grid grid-cols-4 border-t border-line/60 bg-surface-sunken/70 px-2 py-1.5 text-center text-[11px] sm:hidden"
    aria-live="polite"
  >
    <div>
      <span class="block text-slate-400">{t('res.followers')}</span>
      <strong class="font-semibold text-slate-100">{game.state.followers}</strong>
    </div>
    <div>
      <span class="block text-slate-400">{t('res.avgViewers')}</span>
      <strong class="font-semibold text-slate-100">{game.state.avgViewers}</strong>
    </div>
    <div>
      <span class="block text-slate-400">{t('res.money')}</span>
      <strong class="font-semibold text-accent-soft">
        {t('res.currencyValue', { amount: game.state.resources.money })}
      </strong>
    </div>
    <div>
      <span class="block text-slate-400">{t('res.energy')}</span>
      <strong
        class="font-semibold {game.state.resources.energy < 25 ? 'text-danger' : 'text-success'}"
      >
        {game.state.resources.energy}
      </strong>
    </div>
  </div>

  <!-- Navigation tabs -->
  <nav
    class="app-header-no-drag mx-auto max-w-5xl overflow-x-auto border-t border-line/50 px-3 py-1.5"
    aria-label={t('nav.ariaLabel')}
  >
    <div class="flex gap-1" role="tablist" aria-label={t('nav.ariaLabel')}>
      {#each NAV_ITEMS as item, index (item.id)}
        <button
          type="button"
          role="tab"
          bind:this={tabButtons[index]}
          aria-selected={game.activeView === item.id}
          tabindex={game.activeView === item.id ? 0 : -1}
          onclick={() => game.setView(item.id)}
          onkeydown={(e) => handleTabKeydown(e, index)}
          class="min-h-10 shrink-0 rounded-control px-3.5 py-1.5 text-label font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none {game.activeView ===
          item.id
            ? 'bg-accent-strong text-white'
            : 'text-slate-300 hover:bg-surface-raised hover:text-slate-100'}"
        >
          {t(item.labelKey)}
          {#if item.id === 'elevator' && game.milestones.readyToGraduate && !game.state.inWgHouse}
            <span
              class="ml-1.5 inline-block size-2 rounded-full bg-success align-middle"
              aria-hidden="true"
            ></span>
          {/if}
        </button>
      {/each}
    </div>
  </nav>
</header>

<main class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 pb-16">
  <div role="tabpanel">
    {#if game.activeView === 'overview'}
      <DashboardView />
    {:else if game.activeView === 'planner'}
      <PlannerView />
    {:else if game.activeView === 'actions'}
      <ActionsView />
    {:else if game.activeView === 'report'}
      <ReportView />
    {:else if game.activeView === 'elevator'}
      <ElevatorView />
    {/if}
  </div>

  <footer class="border-t border-line/60 pt-4 text-center text-caption text-slate-500">
    {t('app.disclaimer')}
  </footer>
</main>
