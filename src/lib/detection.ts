export function hasRequiredPhrase(text: string, phrase: string): boolean {
  const normalize = (value: string): string =>
    value
      .normalize('NFD')
      .replaceAll(/\p{Mark}/gu, '')
      .toLocaleLowerCase()
      .replaceAll(/\s+/gu, ' ')
      .trim();
  const normalizedPhrase = normalize(phrase);
  return normalizedPhrase.length > 0 && normalize(text).includes(normalizedPhrase);
}

export function findListingText(): string {
  const title = document.querySelector<HTMLInputElement>(
    'input[name*="title" i], input[id*="title" i]'
  );
  const description = findListingEditor();
  return [title?.value ?? '', description?.value ?? ''].join('\n');
}

export function findListingEditor(): HTMLTextAreaElement | null {
  return document.querySelector<HTMLTextAreaElement>(
    'textarea[name*="description" i], textarea[id*="description" i], textarea'
  );
}

export function detectVintedGo(root: ParentNode = document): boolean {
  const text =
    (root instanceof Document ? root.body?.textContent : root.textContent)?.toLocaleLowerCase() ??
    '';
  return /\bvinted\s*go\b/.test(text);
}
