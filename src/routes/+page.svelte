<!-- SPDX-FileCopyrightText: 2026 Bastian Rang and contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<script lang="ts">
  import { base } from '$app/paths';
  import { toast } from '$lib/state/toast.svelte.js';
  import { windowChrome } from '$lib/state/windowChrome.svelte.js';

  // Platzhalter-Startseite. Der App-Rahmen (PWA-Manifest, Offline-Service-Worker,
  // Update-Banner, Toasts) steht bereits; das Spiel selbst entsteht in src/lib/.
</script>

<header
  class="app-header flex items-center gap-3 border-b border-line bg-surface/80 px-5 py-3 backdrop-blur"
  data-wco={windowChrome.visible}
>
  <img src="{base}/pwa-icon.svg" alt="" class="app-header-no-drag size-7" />
  <h1 class="app-header-no-drag text-h1 font-semibold text-slate-100">Madfluencer</h1>
</header>

<main class="mx-auto flex max-w-2xl flex-col gap-8 px-5 py-12">
  <section class="flex flex-col gap-3">
    <p class="text-display font-semibold text-slate-50">Vom Kanal zum Konzern.</p>
    <p class="text-body text-slate-400">
      Eine satirische Creator-zu-Medienmogul-Simulation mit Hommage an Mad TV. Das Spiel befindet
      sich in der Konzeptphase; hier entsteht der offlinefähige Prototyp.
    </p>
  </section>

  <section class="grid gap-3 sm:grid-cols-3">
    <div class="rounded-panel border border-line bg-surface p-4">
      <p class="text-h2 font-semibold text-slate-100">Installierbar</p>
      <p class="mt-1 text-caption text-slate-400">Web-Manifest und maskierbare Icons.</p>
    </div>
    <div class="rounded-panel border border-line bg-surface p-4">
      <p class="text-h2 font-semibold text-slate-100">Offline</p>
      <p class="mt-1 text-caption text-slate-400">Cache-first-Service-Worker.</p>
    </div>
    <div class="rounded-panel border border-line bg-surface p-4">
      <p class="text-h2 font-semibold text-slate-100">Getestet</p>
      <p class="mt-1 text-caption text-slate-400">Vitest, Playwright, ESLint, CI.</p>
    </div>
  </section>

  <section class="flex flex-wrap gap-3">
    <button
      type="button"
      onclick={() => toast.success('Es funktioniert! Toasts sind eingerichtet.')}
      class="rounded-control bg-accent-strong px-4 py-2 text-label font-medium text-white hover:bg-accent"
    >
      Toast zeigen
    </button>
    <a
      href="https://github.com/justb81/Madfluencer"
      class="rounded-control border border-line px-4 py-2 text-label font-medium text-slate-200 hover:bg-surface-raised"
    >
      Projekt auf GitHub
    </a>
  </section>
</main>
