import { describe, expect, it } from 'vitest';
import { detectVintedGo, hasRequiredPhrase } from './detection';

describe('hasRequiredPhrase', () => {
  it('matches case and whitespace variants', () => {
    expect(hasRequiredPhrase('URGENT — pas de   VINTED GO', 'Pas de Vinted Go')).toBe(true);
  });

  it('does not match an empty phrase', () => {
    expect(hasRequiredPhrase('A listing', '')).toBe(false);
  });
});

describe('detectVintedGo', () => {
  it('detects Vinted Go delivery text', () => {
    document.body.innerHTML = '<div>Vinted Go delivery</div>';
    expect(detectVintedGo(document)).toBe(true);
  });

  it('does not detect unrelated text', () => {
    document.body.innerHTML = '<div>Home delivery</div>';
    expect(detectVintedGo(document)).toBe(false);
  });
});
