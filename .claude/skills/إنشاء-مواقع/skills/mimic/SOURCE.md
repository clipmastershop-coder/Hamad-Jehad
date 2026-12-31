From https://github.com/sumanrox/mimic at a2e1f6c (MIT), installed with its own installer: `node bin/install.mjs --dir <this skills folder>`.

Changed here:
- `verify.mjs`, `copy-assets.mjs`: find a globally installed Playwright (`lib/playwright.mjs`).
- `verify.mjs`: a totally different, wrongly sized or missing screenshot counted as a pass; now it fails (`lib/pixel-diff.mjs`, with tests). Screenshot paths are relative to the baseline file.
- `verify.mjs` waits until reveals and entrance motion have finished (`lib/settle.mjs`).

Added: `scripts/capture.mjs` (records a site without a browser MCP server), `references/05-owner-workflow.md`, one note in `SKILL.md`.

Running the upstream installer again replaces this folder and loses these changes.
