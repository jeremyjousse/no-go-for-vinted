import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('built Chrome content script', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    history.replaceState(null, '', '/items/123/edit');
  });

  it('runs as a classic script, updates the listing check and responds to settings changes', async () => {
    const source = readFileSync('dist/content.js', 'utf8');
    const addListener = vi.fn();
    let enabled = true;
    vi.stubGlobal('chrome', {
      storage: {
        local: { get: async () => ({ settings: { enabled, requiredPhrase: 'PAS DE VINTED GO' } }) },
        onChanged: { addListener }
      }
    });
    document.body.innerHTML =
      '<input name="title" value="Vinyl"><textarea id="description">An album</textarea>';

    expect(() => new Function(source)()).not.toThrow();
    await vi.waitFor(() => {
      expect(document.querySelector('#nogo-listing-check')?.shadowRoot?.textContent).toContain(
        'phrase missing'
      );
    });

    const editor = document.querySelector('textarea');
    expect(editor).not.toBeNull();
    if (!editor) throw new Error('Missing test editor');
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    const insert = document
      .querySelector('#nogo-listing-check')
      ?.shadowRoot?.querySelector('button');
    expect(insert).not.toBeNull();
    insert?.focus();
    document.body.append(document.createElement('div'));
    await Promise.resolve();
    expect(document.querySelector('#nogo-listing-check')?.shadowRoot?.activeElement).toBe(insert);
    insert?.click();
    expect(editor.value).toBe('An album');
    insert?.click();
    expect(editor.value).toBe('PAS DE VINTED GO\n\nAn album');
    expect(document.querySelector('#nogo-listing-check')?.shadowRoot?.textContent).toContain(
      'ready'
    );

    editor.value = 'An album';
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    expect(document.querySelector('#nogo-listing-check')?.shadowRoot?.textContent).toContain(
      'phrase missing'
    );
    expect(document.querySelector('#nogo-vinted-go-panel')).toBeNull();

    enabled = false;
    expect(addListener).toHaveBeenCalledOnce();
    addListener.mock.calls[0]?.[0]({}, 'local');
    await vi.waitFor(() => expect(document.querySelector('#nogo-listing-check')).toBeNull());
  });
});
