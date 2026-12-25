---
name: web-3d
description: "Build a real 3D website with Three.js, React Three Fiber, Drei, GSAP, Lenis and Motion from a tested starter, then check it on phones and with Lighthouse. Use for \"موقع 3D\", \"مجسم يتحرك بالموقع\", \"Three.js site\", \"3D product page\". For photo or video scroll sites use scroll-craft."
---

# 3D website

## Owner rules

- Work in the session scratchpad, not in the store. This repository is public and the store does not use these libraries.
- Real or licensed models and photos only, no emoji. Ask before anything paid and before publishing.
- Show one still of the hero before building the whole page. Two finished sites were rejected because the look was not agreed first.
- Arabic is right to left and animated by whole words, never by letters.

## Steps

1. Agree the look: `ui-ux-pro-max`, plus `impeccable` or `design-taste-frontend` when present.
2. `bash scripts/new.sh <folder>` copies the starter and installs the pinned versions (React 19, so do not mix them into the store, which is on React 18).
3. Put models in `public/` as compressed `.glb` under 2 MB and load them with Drei `useGLTF`. The starter's shape is only a placeholder; replace it.
4. Keep: `dpr` capped at 1.75, light from `Lightformer` (no remote HDR files), real HTML text over the canvas, `prefers-reduced-motion`, one canvas per page.
5. `npm run build`, serve `dist`, then screenshot 390x844, 820x1180 and 1440x900 at several scroll positions and look at them.
6. `bash scripts/lighthouse.sh <url> <out-folder>` for speed, accessibility and search scores. The cloud machine has no graphics card, so the performance score may stay empty and blocking time looks huge for 3D; use the other scores and say speed needs a real phone.
