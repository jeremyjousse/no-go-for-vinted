import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadSettings, saveSettings } from './settings';

afterEach(() => vi.unstubAllGlobals());

describe('settings storage', () => {
  it('fills missing fields with defaults', async () => {
    vi.stubGlobal('chrome', {
      storage: { local: { get: async () => ({ settings: { enabled: false } }) } }
    });
    await expect(loadSettings()).resolves.toMatchObject({
      enabled: false,
      requiredPhrase: 'PAS DE VINTED GO'
    });
  });

  it('rejects invalid stored values instead of using them', async () => {
    vi.stubGlobal('chrome', {
      storage: { local: { get: async () => ({ settings: { enabled: 'false' } }) } }
    });
    await expect(loadSettings()).rejects.toThrow();
  });

  it('surfaces storage failures', async () => {
    vi.stubGlobal('chrome', {
      storage: {
        local: {
          set: async () => {
            throw new Error('storage failed');
          }
        }
      }
    });
    await expect(
      saveSettings({ enabled: true, requiredPhrase: 'test', refusalMessage: 'test' })
    ).rejects.toThrow('storage failed');
  });
});
