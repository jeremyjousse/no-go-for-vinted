import * as v from 'valibot';

const settingsSchema = v.object({
  enabled: v.optional(v.boolean(), true),
  requiredPhrase: v.optional(v.string(), 'PAS DE VINTED GO'),
  refusalMessage: v.optional(
    v.string(),
    'Bonjour, je ne peux pas accepter une livraison avec Vinted Go. Merci pour votre compréhension.'
  )
});

export type Settings = v.InferOutput<typeof settingsSchema>;

export async function loadSettings(): Promise<Settings> {
  if (typeof chrome === 'undefined' || !chrome.storage)
    throw new Error('Chrome storage is unavailable');
  const stored = await chrome.storage.local.get('settings');
  return v.parse(settingsSchema, stored.settings === undefined ? {} : stored.settings);
}

export async function saveSettings(settings: Settings): Promise<void> {
  if (typeof chrome === 'undefined' || !chrome.storage)
    throw new Error('Chrome storage is unavailable');
  await chrome.storage.local.set({ settings: v.parse(settingsSchema, settings) });
}
