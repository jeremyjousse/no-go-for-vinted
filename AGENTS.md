# Repository Agent Guide

## Architecture

- `src/App.svelte`: Chrome popup.
- `src/Options.svelte`: Chrome options page.
- `src/content.ts`: Vinted page integration and shadow-DOM panels.
- `src/lib/detection.ts`: DOM-facing and pure detection functions.
- `src/lib/settings.ts`: Chrome storage boundary.
- `public/manifest.json`: Manifest V3 permissions and content-script matching.
- `vite.content.config.ts`: Bundles the content script as a standalone classic script for Chrome.

## Adopted Frontend Patterns

- **Boundary validation**: Parse Chrome storage data with Valibot before use.

## Quality Commands

```bash
mise run verify
mise run lint
mise run format:check
mise run format
mise run check
mise run test
mise run build
```
