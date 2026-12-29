<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<script lang="ts">
  import { game } from '$lib/state/game.svelte.js';
  import { t, tDynamic } from '$lib/utils/i18n.js';

  let equipmentCards = $derived(
    game.equipmentTiers.map((tier) => ({
      tier,
      owned: tier.level <= game.state.equipmentLevel,
      isNext: game.nextEquipment?.id === tier.id,
      canAfford: game.state.resources.money >= tier.cost,
    })),
  );

  let clusterCards = $derived(
    game.starterClusters.map((cluster) => ({
      cluster,
      selected: game.state.nicheId === cluster.id,
    })),
  );

  function formatSize(size: number): string {
    return `${Math.round(size / 1000)}k`;
  }
</script>

<section class="flex flex-col gap-6" aria-labelledby="actions-heading">
  <div>
    <h2 id="actions-heading" class="text-display font-semibold text-slate-50">
      {t('actions.title')}
    </h2>
    <p class="mt-1 text-body text-slate-400">{t('actions.subtitle')}</p>
  </div>

  <!-- Equipment -->
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-h1 font-semibold text-slate-100">{t('actions.equipmentTitle')}</h3>
      {#if !game.nextEquipment}
        <span class="text-caption font-medium text-success">{t('actions.equipmentMaxed')}</span>
      {/if}
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each equipmentCards as { tier, owned, isNext, canAfford } (tier.id)}
        <div
          class="flex flex-col justify-between gap-3 rounded-panel border p-4 {owned
            ? 'border-success/40 bg-emerald-950/20'
            : isNext
              ? 'border-accent/50 bg-surface'
              : 'border-line bg-surface/60 opacity-75'}"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <p class="text-h2 font-semibold text-slate-100">{tDynamic(tier.nameKey)}</p>
              <span class="text-caption font-medium {owned ? 'text-success' : 'text-slate-400'}">
                {#if owned}
                  {t('actions.equipmentOwned')}
                {:else if isNext}
                  {t('actions.equipmentNext')}
                {:else}
                  {t('actions.equipmentLocked')}
                {/if}
              </span>
            </div>
            <div class="mt-2 flex flex-wrap gap-3 text-caption text-slate-300">
              <span>{t('actions.equipmentQuality', { multiplier: tier.qualityMultiplier })}</span>
              <span>
                {t('actions.equipmentLiveMin', {
                  percent: Math.round(tier.minLiveQuality * 100),
                })}
              </span>
            </div>
          </div>

          {#if isNext}
            <button
              type="button"
              disabled={!canAfford}
              onclick={() => game.buyNextEquipment()}
              class="min-h-11 rounded-control px-4 py-2 text-label font-semibold transition focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none {canAfford
                ? 'bg-accent-strong text-white hover:bg-accent'
                : 'cursor-not-allowed border border-line bg-surface-raised text-slate-400'}"
            >
              {#if canAfford}
                {t('actions.equipmentBuy', { cost: tier.cost })}
              {:else}
                {t('actions.equipmentMissingMoney', {
                  amount: tier.cost - game.state.resources.money,
                })}
              {/if}
            </button>
          {/if}
        </div>
      {/each}
    </div>
  </div>

  <!-- Niche selection -->
  <div class="flex flex-col gap-3">
    <div>
      <h3 class="text-h1 font-semibold text-slate-100">{t('actions.nicheTitle')}</h3>
      <p class="mt-1 text-body text-slate-400">{t('actions.nicheSubtitle')}</p>
      {#if game.state.nicheId && game.state.completedDays > 0}
        <p class="mt-1 text-caption text-warning">{t('actions.nicheSwitchWarning')}</p>
      {/if}
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each clusterCards as { cluster, selected } (cluster.id)}
        <div
          class="flex flex-col justify-between gap-3 rounded-panel border p-4 {selected
            ? 'border-success/60 bg-emerald-950/25'
            : 'border-line bg-surface'}"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <p class="text-h2 font-semibold text-slate-100">
                {tDynamic(`cluster.${cluster.id}.name`)}
              </p>
              {#if selected}
                <span class="rounded-full bg-success/20 px-2 py-0.5 text-caption text-success">
                  {t('actions.nicheSelected')}
                </span>
              {/if}
            </div>
            <p class="mt-1 text-caption text-slate-300">
              {tDynamic(`cluster.${cluster.id}.desc`)}
            </p>
            <div class="mt-2.5 flex flex-wrap gap-2 text-caption text-slate-400">
              <span class="rounded bg-surface-raised px-2 py-0.5">
                {t('actions.clusterSize', { size: formatSize(cluster.size) })}
              </span>
              <span class="rounded bg-surface-raised px-2 py-0.5">
                {t('actions.clusterLoyalty', { percent: Math.round(cluster.loyalty * 100) })}
              </span>
              <span class="rounded bg-surface-raised px-2 py-0.5">
                {t('actions.clusterAdTolerance', {
                  percent: Math.round(cluster.adTolerance * 100),
                })}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={selected}
            onclick={() => game.chooseNiche(cluster.id)}
            class="min-h-11 rounded-control px-4 py-2 text-label font-semibold transition focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:outline-none {selected
              ? 'cursor-default border border-success/40 bg-emerald-950/40 text-success'
              : 'bg-surface-raised text-slate-100 hover:bg-accent-strong hover:text-white'}"
          >
            {#if selected}
              {t('actions.nicheSelected')}
            {:else if game.state.nicheId}
              {t('actions.nicheSwitch')}
            {:else}
              {t('actions.nicheSelect')}
            {/if}
          </button>
        </div>
      {/each}
    </div>
  </div>
</section>
