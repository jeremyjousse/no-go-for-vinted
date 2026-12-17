<script lang="ts">
  import { onMount } from 'svelte';
  import { loadSettings, saveSettings, type Settings } from './lib/settings';

  let settings = $state<Settings | null>(null);
  let saved = $state(false);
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

  async function save(): Promise<void> {
    if (!settings) return;
    try {
      await saveSettings($state.snapshot(settings));
      error = '';
      saved = true;
      window.setTimeout(() => {
        saved = false;
      }, 1800);
    } catch (cause: unknown) {
      console.error('NoGo: failed to save settings', cause);
      saved = false;
      error = 'Unable to save settings. Please try again.';
    }
  }
</script>

<main class="options">
  <header class="options-header">
    <img class="mark" src="./logo.svg" alt="" />
    <div>
      <p class="eyebrow">NoGo for Vinted</p>
      <h1>Protection settings</h1>
    </div>
  </header>

  {#if error}<p class="error" role="alert">{error}</p>{/if}
  {#if settings}
    <section>
      <label class="toggle-row">
        <span>
          <strong>Enable safeguards</strong>
          <small>Show checks and alerts on supported Vinted pages.</small>
        </span>
        <input type="checkbox" bind:checked={settings.enabled} />
      </label>

      <label>
        <span>Required listing phrase</span>
        <input type="text" bind:value={settings.requiredPhrase} maxlength="160" />
      </label>

      <label>
        <span>Pre-filled refusal message</span>
        <textarea bind:value={settings.refusalMessage} rows="5" maxlength="1000"></textarea>
      </label>

      <button class="primary" onclick={save} type="button">
        {saved ? 'Saved' : 'Save settings'}
      </button>
    </section>
  {/if}
</main>
