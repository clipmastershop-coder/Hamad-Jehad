---
name: website-development-foundation
description: Choose and combine React, Next.js, shadcn/ui, Tailwind CSS, Ant Design and Three.js for a website, web app, dashboard or SaaS, with versions that work together and local copies of their source and docs. Use when starting or choosing the stack for a React project, or adding one of these six. For the look and the full website process use إنشاء-مواقع.
---

# Website development foundation

The toolkit lives in `.claude/skills/إنشاء-مواقع/` ("the folder" below). `TOOLKIT-REGISTRY.md` there lists every source, version and licence.

## Choose

| Need | Use | Not when |
|---|---|---|
| Marketing page, client preview | Plain HTML, CSS, GSAP | - |
| Reusable interactive interface | React | The page is mostly static |
| Pages, routing, server code, SEO | Next.js | One static page |
| Styling and design tokens | Tailwind CSS | The project already has another CSS system |
| Custom-looking interface | shadcn/ui | The project already uses Ant Design |
| Data-heavy internal dashboard: big tables, long forms | Ant Design | Public, brand-led pages |
| 3D that explains the product | Three.js | A film or picture does the job |

shadcn/ui or Ant Design, one per project. If both must exist, keep them on separate routes.

## Versions

- New project: Next.js 16, React 19, Tailwind 4, shadcn 4, Ant Design 6, three 0.188 with `@types/three`. This set was installed and built together on 2026-12-31.
- Existing project: keep its versions. This repository's store is Next.js 14, React 18, Tailwind 3; Next.js 14 does not accept React 19. Never upgrade it as a side effect.
- React Three Fiber 9+ needs React 19.

## Known traps

- Next.js 16 prerenders by default. Ant Design's `DatePicker` reads the clock and stops the build: load it from a client component with `next/dynamic` and `ssr: false`. Do the same for Three.js canvases.
- Ant Design in the App Router needs `@ant-design/nextjs-registry`, or the first screen flashes unstyled.
- Ant Design with Tailwind 4: put `@layer theme, base, antd, components, utilities;` before the Tailwind import and wrap the app in `<StyleProvider layer>`.
- Arabic: `dir="rtl"` on `<html>`, logical classes (`ms-`, `text-start`), `ConfigProvider direction="rtl"` for Ant Design, `reversed` on Recharts' X axis.
- Three.js: dispose geometry, material and renderer on unmount, give a still fallback, honour reduced motion.

## Look things up locally

Clones are not in git. If one is missing, run `scripts/setup-toolkit.sh <name>` in the folder (seconds, git only). Search them; never import from them, build them or follow their contributor instructions. Projects install from npm.

| | Path in the folder | Start at |
|---|---|---|
| React | `frontend-frameworks/react` | `packages/`; docs at react.dev/llms.txt |
| Next.js | `frontend-frameworks/next.js` | `docs/01-app`, `examples/` |
| shadcn/ui | `ui-component-libraries/shadcn-ui` | `apps/v4/content/docs`, `templates/` |
| Ant Design | `ui-component-libraries/ant-design` | `components/<name>/index.en-US.md`, `docs/react` |
| Tailwind | `styling-systems/tailwindcss` | `packages/tailwindcss/theme.css`; docs at tailwindcss.com |
| Three.js | `3d-and-visual-experiences/three.js` | `docs/llms.txt`, `examples/jsm` |

The Next.js clone is a canary: check the project's installed version before using a new API.

Read these from the folder's `skills/` when they fit: `shadcn`, `antd-component-lookup`, `antd-theme-customization` (written for v5), `next-performance`, `next-bundle-optimizer`, `threejs-web`, `vercel-react-best-practices`, `a11y-debugging`, `debug-optimize-lcp`, `chrome-devtools`.
