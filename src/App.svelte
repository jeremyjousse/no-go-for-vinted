<script lang="ts">
  import { onMount } from 'svelte';
  import { loadSettings, saveSettings, type Settings } from './lib/settings';

  let settings = $state<Settings | null>(null);
  let error = $state('');

  onMount(() => {
    void loadSettings()
      .then((loaded) => {
        settings = loaded;
      })
      .catch((cause: unknown) => {
        console.error('NoGo: failed to load settings', cause);
        error = 'Unable to load settings. Check the extension and try again.';
      });
  });

  async function toggle(): Promise<void> {
    if (!settings) return;
    const updated = { ...settings, enabled: !settings.enabled };
    try {
      await saveSettings(updated);
      settings = updated;
      error = '';
    } catch (cause: unknown) {
      console.error('NoGo: failed to save settings', cause);
      error = 'Unable to save settings. Please try again.';
    }
  }

  function openOptions(): void {
    if (chrome?.runtime?.openOptionsPage) {
      void chrome.runtime.openOptionsPage();
    }
  }
</script>

<main>
  <header>
    <img class="mark" src="./logo.svg" alt="" />
    <div>
      <p class="eyebrow">Vinted safeguard</p>
      <h1>NoGo</h1>
    </div>
  </header>

  {#if settings}
    <button
      class="status"
      class:off={!settings.enabled}
      onclick={toggle}
      type="button"
      aria-pressed={settings.enabled}
    >
      <span class="dot"></span>
      <span>
        <strong>{settings.enabled ? 'Protection active' : 'Protection paused'}</strong>
        <small>{settings.enabled ? 'Watching Vinted pages' : 'No checks are running'}</small>
      </span>
      <span class="switch" aria-hidden="true"><span></span></span>
    </button>
  {/if}
  {#if error}<p class="error" role="alert">{error}</p>{/if}

  <button class="settings" onclick={openOptions} type="button">Manage settings</button>
</main>
