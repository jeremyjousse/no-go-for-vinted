# NoGo for Vinted

Chrome Manifest V3 extension that helps Vinted sellers detect missing listing safeguards and Vinted Go deliveries.

## Development

```bash
npm install
npm run dev
npm run verify
```

1. Run `npm run build`.
2. Open `chrome://extensions` and enable developer mode.
3. Load `dist/` as an unpacked extension.
4. After each build, reload the extension in `chrome://extensions`.
5. Reload any open Vinted tabs to activate the updated content script.

## Safety boundaries

- The extension never sends messages or cancels orders automatically.
- Listing and refusal actions require the seller's explicit confirmation.
- Settings are stored locally with `chrome.storage.local`.
- No account or external server is required.
