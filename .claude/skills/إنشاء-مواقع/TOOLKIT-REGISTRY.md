# Toolkit registry

Checked 2026-12-31. All repositories are official and active. Paths are relative to this folder.

## Cloned references

Shallow clones at the pinned commits, not in git (about 1.6 GB). They are for reading; projects install from npm.

| Name | Repository | Path | Version, commit | Stars | Licence | Purpose | Needs in a project |
|---|---|---|---|---|---|---|---|
| React | github.com/react/react (moved from facebook/react) | `frontend-frameworks/react` | 19.3, 599f5cd | 251,772 | MIT | Interactive interfaces | `react react-dom` |
| Next.js | github.com/vercel/next.js | `frontend-frameworks/next.js` | 16.6 canary, bb76135 (npm: 16.5.3) | 144,218 | MIT | Full web apps, routing | React 18.2+ or 19 |
| shadcn/ui | github.com/shadcn-ui/ui | `ui-component-libraries/shadcn-ui` | 4.24.1, 00d00f6 | 132,166 | MIT | Components copied into the project | React, Tailwind |
| Ant Design | github.com/ant-design/ant-design | `ui-component-libraries/ant-design` | 6.7.5, 7a7cd3d | 100,861 | MIT | Data-heavy dashboards | React 18+ |
| Tailwind CSS | github.com/tailwindlabs/tailwindcss | `styling-systems/tailwindcss` | 4.3.5, 4a74dde | 99,415 | MIT | Styling, design tokens | none |
| Three.js | github.com/mrdoob/three.js | `3d-and-visual-experiences/three.js` | 0.188.0, a4b7d83 | 123,670 | MIT | 3D and visual effects | `@types/three` for TypeScript |

Usage: the `website-development-foundation` skill.
Install or repair: `scripts/setup-toolkit.sh [name]`. Verify: `scripts/setup-toolkit.sh --check`.
Update: `scripts/setup-toolkit.sh --latest [name]`, then put the printed commit in the script and here.

## Skills copied from their repositories

In `skills/`, unchanged, each with its licence and `SOURCE.md`. To update, copy the folder again from the repository.

| Skills | From |
|---|---|
| `shadcn` | shadcn-ui/ui |
| `antd-component-lookup`, `antd-theme-customization` | ant-design/ant-design |
| `next-performance`, `next-bundle-optimizer` | vercel/next.js |
| `a11y-debugging`, `debug-optimize-lcp`, `chrome-devtools` | ChromeDevTools/chrome-devtools-mcp |
| `clone-website` | JCodesMore/ai-website-cloner-template, 41,716 stars, MIT |
| `web-clone` | Jane-xiaoer/claude-skill-web-clone, 1,170 stars, MIT |

Run through `npx`, not installed: `dembrandt` 0.50.0 (dembrandt/dembrandt, 4,397 stars, MIT). Update the version in `references/clone-rebrand.md`.

Left out: skills for contributors of those projects, migration skills, and `next-dev-loop` (needs Next.js 16.3+ and a second browser tool).

## Installed at user level

By the cloud environment's setup script. `awesome-design`, `impeccable` and `playwright-cli` are also copied into `skills/`; `design-taste-frontend` and `img2threejs` (Apache-2.0) are fetched by `scripts/setup-toolkit.sh` because of their size. Update both places together.

| Skill | Repository | Stars | Licence |
|---|---|---|---|
| `awesome-design` | VoltAgent/awesome-design-md | 149,853 | MIT |
| `design-taste-frontend` | Leonxlnx/taste-skill | 135,887 | MIT |
| `impeccable` | pbakaus/impeccable | 134,640 | Apache-2.0 |
| `playwright-cli` | microsoft/playwright-cli (Playwright: microsoft/playwright, 104,041) | - | Apache-2.0 |

## MCP server

`chrome-devtools`: ChromeDevTools/chrome-devtools-mcp 1.17.0, 65,062 stars, BSD-3-Clause, Node 22. Declared in the repository's `.mcp.json`, started by `scripts/chrome-devtools-mcp.mjs`, approved by the owner on 2026-12-31. Usage statistics and CrUX lookups are off. Update: the version in that script. Used for performance traces and Lighthouse; clicking and screenshots stay with `playwright-cli`.
