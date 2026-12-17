import {
  detectVintedGo,
  findListingEditor,
  findListingText,
  hasRequiredPhrase
} from './lib/detection';
import { loadSettings, type Settings } from './lib/settings';

let settings: Settings | null = null;
let listingHost: HTMLDivElement | null = null;
let messageHost: HTMLDivElement | null = null;
let messageDetected = false;
let messageDismissed = false;
let listingRenderKey = '';

function createShadowHost(id: string): { host: HTMLDivElement; root: ShadowRoot } {
  const existing = document.getElementById(id);
  if (existing instanceof HTMLDivElement) existing.remove();
  const host = document.createElement('div');
  host.id = id;
  const root = host.attachShadow({ mode: 'open' });
  document.documentElement.append(host);
  return { host, root };
}

function setFieldValue(editor: HTMLTextAreaElement | HTMLInputElement, value: string): void {
  const prototype =
    editor instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  if (!setter) throw new Error('Cannot update the Vinted input field');
  setter.call(editor, value);
  editor.dispatchEvent(new Event('input', { bubbles: true }));
}

function insertPhrase(editor: HTMLTextAreaElement, phrase: string): void {
  if (window.confirm(`Insert "${phrase}" at the beginning of the description?`)) {
    setFieldValue(editor, `${phrase}\n\n${editor.value}`);
  }
}

async function copyPhrase(phrase: string): Promise<void> {
  await navigator.clipboard.writeText(phrase);
}

function renderListingCheck(): void {
  if (
    !settings?.enabled ||
    (!location.pathname.includes('/new') &&
      !location.pathname.includes('/edit') &&
      !location.pathname.includes('/dressing'))
  ) {
    listingHost?.remove();
    listingHost = null;
    listingRenderKey = '';
    return;
  }
  const text = findListingText();
  const compliant = hasRequiredPhrase(text, settings.requiredPhrase);
  const key = JSON.stringify([compliant, settings.requiredPhrase, Boolean(findListingEditor())]);
  if (listingHost?.isConnected && listingRenderKey === key) return;
  if (!listingHost?.isConnected) {
    const created = createShadowHost('nogo-listing-check');
    listingHost = created.host;
  }
  const root = listingHost.shadowRoot;
  if (!root) return;
  listingRenderKey = key;
  root.replaceChildren();
  const style = document.createElement('style');
  style.textContent = `
    :host { all: initial }
    .card { position: fixed; z-index: 2147483646; right: 18px; bottom: 18px; width: 280px; box-sizing: border-box; border: 1px solid rgba(23,33,29,.12); border-radius: 16px; padding: 12px; background: ${compliant ? '#effaf4' : '#fff8e8'}; color: #17211d; box-shadow: 0 16px 40px rgba(35,70,53,.18); font: 13px/1.45 Inter,system-ui,sans-serif }
    strong { display:block; margin-bottom:3px } small { display:block; color:#627069 } button { width:100%; margin-top:9px; border:0; border-radius:10px; padding:9px 10px; background:#087f5b; color:white; font-weight:800; cursor:pointer } button.secondary { background:#edf2ef; color:#3f5048 } button:focus-visible { outline:3px solid rgba(25,169,116,.3); outline-offset:2px }
  `;
  const card = document.createElement('div');
  card.className = 'card';
  const title = document.createElement('strong');
  title.textContent = compliant ? 'Listing safeguard: ready' : 'Listing safeguard: phrase missing';
  const detail = document.createElement('small');
  detail.textContent = compliant
    ? 'The configured phrase is present.'
    : `Expected: ${settings.requiredPhrase}`;
  card.append(title, detail);
  if (!compliant) {
    const insert = document.createElement('button');
    insert.type = 'button';
    insert.textContent = 'Insert phrase';
    insert.disabled = !findListingEditor();
    insert.addEventListener('click', () => {
      const editor = findListingEditor();
      if (editor && settings) insertPhrase(editor, settings.requiredPhrase);
    });
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'secondary';
    copy.textContent = 'Copy phrase';
    copy.addEventListener('click', () => {
      if (settings)
        void copyPhrase(settings.requiredPhrase).catch((error: unknown) => {
          console.error('NoGo: failed to copy the phrase', error);
          detail.textContent = 'Could not copy the phrase. Please copy it manually.';
        });
    });
    card.append(insert, copy);
  }
  root.append(style, card);
}

function findComposer(): HTMLElement | null {
  return document.querySelector<HTMLElement>(
    'textarea[name*="message"], textarea[placeholder*="message"], [contenteditable="true"][role="textbox"], textarea'
  );
}

function prefillRefusal(): void {
  if (!settings) return;
  const composer = findComposer();
  if (!composer) return;
  const current =
    composer instanceof HTMLTextAreaElement || composer instanceof HTMLInputElement
      ? composer.value
      : (composer.textContent ?? '');
  if (
    current.trim() &&
    !window.confirm('A draft already exists. Replace it with the configured refusal message?')
  )
    return;
  if (composer instanceof HTMLTextAreaElement || composer instanceof HTMLInputElement) {
    setFieldValue(composer, settings.refusalMessage);
  } else {
    composer.textContent = settings.refusalMessage;
    composer.dispatchEvent(new InputEvent('input', { bubbles: true }));
  }
  composer.focus();
}

function renderMessagePanel(): void {
  const detected =
    settings?.enabled === true &&
    /\/(inbox|messages)(\/|$)/.test(location.pathname) &&
    detectVintedGo(document);
  if (!detected) {
    if (messageDetected) messageDismissed = false;
    messageDetected = false;
    messageHost?.remove();
    messageHost = null;
    return;
  }
  if (!messageDetected) messageDismissed = false;
  messageDetected = true;
  if (messageDismissed) return;
  if (messageHost?.isConnected) return;
  if (!messageHost?.isConnected) {
    const created = createShadowHost('nogo-vinted-go-panel');
    messageHost = created.host;
  }
  const root = messageHost.shadowRoot;
  if (!root) return;
  root.replaceChildren();
  const style = document.createElement('style');
  style.textContent = `
    :host { all: initial }
    .panel { position:fixed; z-index:2147483647; right:18px; bottom:18px; width:320px; box-sizing:border-box; border:1px solid rgba(23,33,29,.12); border-radius:18px; overflow:hidden; background:white; color:#17211d; box-shadow:0 18px 50px rgba(35,70,53,.22); font:13px/1.45 Inter,system-ui,sans-serif }
    .head { display:flex; align-items:center; justify-content:space-between; padding:14px; background:#fff4d6 } .title { display:flex; align-items:center; gap:8px } .badge { width:8px; height:8px; border-radius:50%; background:#e59a12 } h2 { margin:0; font-size:14px } .icon { border:0; border-radius:8px; width:30px; height:30px; color:#64716b; background:rgba(255,255,255,.7); cursor:pointer }
    .body { padding:14px } p { margin:0 0 12px; color:#5d6b64 } .primary { width:100%; border:0; border-radius:11px; padding:11px; background:#087f5b; color:white; font-weight:800; cursor:pointer } .primary:focus-visible,.icon:focus-visible { outline:3px solid rgba(25,169,116,.3); outline-offset:2px } .hint { display:block; margin-top:10px; color:#718078 }
  `;
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `<div class="head"><div class="title"><span class="badge"></span><h2>Vinted Go detected</h2></div><button class="icon" type="button" aria-label="Close panel">×</button></div><div class="body"><p>This conversation uses Vinted Go. Review the order before continuing.</p><button class="primary" type="button">Pre-fill refusal message</button><small class="hint">Cancel the order manually in Vinted. This extension never sends or cancels automatically.</small></div>`;
  panel.querySelector('.icon')?.addEventListener('click', () => {
    messageDismissed = true;
    messageHost?.remove();
    messageHost = null;
  });
  panel.querySelector('.primary')?.addEventListener('click', prefillRefusal);
  root.append(style, panel);
}

function update(): void {
  renderListingCheck();
  renderMessagePanel();
}

function refreshSettings(): void {
  void loadSettings()
    .then((loaded) => {
      settings = loaded;
      update();
    })
    .catch((error: unknown) => console.error('NoGo: failed to load settings', error));
}

refreshSettings();
const observer = new MutationObserver(update);
observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
document.addEventListener('input', update);
chrome.storage.onChanged.addListener((_changes, area) => {
  if (area === 'local') refreshSettings();
});
