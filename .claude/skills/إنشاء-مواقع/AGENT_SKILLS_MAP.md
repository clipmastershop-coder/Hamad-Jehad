# Agent skills map

Which website skill to use when. All live in `skills/<name>/SKILL.md` beside this file and are read from there on demand, so they do not crowd the main skill list. Each folder keeps its licence and `SOURCE.md` (repository and commit).

## 1. Creative and art direction

Pick the direction here before any code. `design-taste-frontend` leads; `frontend-design` is the second opinion. Real brand colours beat every palette they suggest.

| Skill | Repository | What for and when |
|---|---|---|
| `frontend-design` | anthropics/skills | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps with aesthetic direction, typography, and making choices that don't read as templated defaults. |
| `cinematic-scroll-websites` | Motionsites-AI/claude-skill | Build a cinematic scroll website (a "scroll story"), where scrolling plays a film or an animation that tells the story of a product, place or business. |
| `walk-in` | Motionsites-AI/claude-skill | Build a "walk-in website": a site whose first screen walks the visitor into a real place (a shop, cafe, gym, salon, hotel, showroom, gallery, building) by scrolling or dragging, instead of showing them a… |

Outside this folder: `design-taste-frontend` (Leonxlnx/taste-skill, installed in `~/.claude/skills`, 122 MB so not copied here): art direction and local visual check. Also `motion-sites` for licensed ready designs, `awesome-design` for known brand systems.

## 2. UI, UX and design systems

`ui-ux-pro-max` answers rules questions, `ui-research` looks at real products, `prototype` compares directions. Native app skills are only for native apps.

| Skill | Repository | What for and when |
|---|---|---|
| `apple-design` | emilkowalski/skills | Apple's approach to interface design and fluid, physical motion, translated for the web. |
| `ui-research` | emilkowalski/skills | Research a UI question before building — open the products, open-source components, and docs that solve it best, measure what they do (states, keyboard, motion, copy), and turn it into one recommendation with… |
| `prototype` | emilkowalski/skills | Build multiple genuinely different versions of a UI piece you describe, rendered behind a visual picker so you can flip through them live and promote the one that feels right. |
| `pick-ui-library` | emilkowalski/skills | Pick the library for a frontend task from a curated list — primitives, toasts, drawers, command menus, OTP, numbers, charts, virtualization, drag and drop, state, styling. |
| `learn-taste` | emilkowalski/skills | Turn a session's design corrections into rules, with their why, in DESIGN.md, a project skill, or a lint check. |
| `ask-emil` | emilkowalski/skills | Ask which skill or flow fits your situation. A router over the skills in this repo. |
| `ask-sonner` | emilkowalski/skills | Guide to Sonner, the React toast library — install and wire up the Toaster, pick the right toast() call, promise and loading toasts, updating, dismissing and persisting toasts, styling, theming and icons,… |
| `product-from-scratch` | linegel/threejs-complete-set-of-skill | Design a product change before building it. Decides which of BRD, PRD, XDS, and SDD the change needs, and supplies the story, scenario, and state grammars for writing them, a vocabulary for naming controls… |
| `magic-ui` | magicuidesign/magicui | Use this skill when users want to add, customize, or troubleshoot Magic UI components in React/Next.js projects. |
| `shadcn` | shadcn-ui/ui | Add, style and compose shadcn/ui components. Projects with `components.json`. |
| `antd-component-lookup`, `antd-theme-customization` | ant-design/ant-design | Props and theming of Ant Design. Written for v5; check against v6. |
| `write-swift` | emilkowalski/skills | How to write modern Swift well — modeling with value types, Swift 6 data-race safety and approachable concurrency (@concurrent, main-actor-by-default, actors, task groups), protocols and generics (some vs… |

Outside this folder: `ui-ux-pro-max` (nextlevelbuilder/ui-ux-pro-max-skill) and `impeccable` (user level): search tool for rules, final polish.

## 3. Motion design

Decide with `emil-design-eng` whether it should move, order it with `choreograph`, review with `improve-animations`. One entrance per container, `transform` and `opacity` only.

| Skill | Repository | What for and when |
|---|---|---|
| `emil-design-eng` | emilkowalski/skills | Build and polish UI motion and the invisible details that make an interface feel great. Decides whether something should animate, then picks the tool, properties, easing, duration, and exit, and writes it. |
| `choreograph` | emilkowalski/skills | Coordinate several elements that animate together — decide what moves, in what order, how much they overlap, and what stays still — so a group reads as one intentional motion instead of a pile of separate… |
| `improve-animations` | emilkowalski/skills | Review, audit, and fix motion that already exists, in a diff, a component, or a whole app. |
| `animation-vocabulary` | emilkowalski/skills | Reverse-lookup glossary that turns a vague description of a web animation or motion effect into its exact term ("the bouncy thing when a popover opens" → Pop in; "the iOS rubber-band scroll" → Rubber-banding). |
| `gestures` | emilkowalski/skills | Build drag, swipe, and sheet interactions that track the finger 1:1 and stay interruptible. |
| `animate-expo` | emilkowalski/skills | Build animations in React Native and Expo, making the decisions in the order that determines whether they feel right — should it animate, which thread it runs on, which properties, spring or timing, how the… |

## 4. GSAP and scroll scenes

GSAP is the one animation engine on a page: do not add Framer Motion or another scroll library beside it. All plugins are free. Use `gsap.matchMedia()` for phones and reduced motion.

| Skill | Repository | What for and when |
|---|---|---|
| `gsap-core` | greensock/gsap-skills | Official GSAP skill for the core API — gsap.to(), from(), fromTo(), easing, duration, stagger, defaults, gsap.matchMedia() (responsive, prefers-reduced-motion). |
| `gsap-timeline` | greensock/gsap-skills | Official GSAP skill for timelines — gsap.timeline(), position parameter, nesting, playback. |
| `gsap-scrolltrigger` | greensock/gsap-skills | Official GSAP skill for ScrollTrigger — scroll-linked animations, pinning, scrub, triggers. |
| `gsap-plugins` | greensock/gsap-skills | Official GSAP skill for GSAP plugins — registration, ScrollToPlugin, ScrollSmoother, Flip, Draggable, Inertia, Observer, SplitText, ScrambleText, SVG and physics plugins, CustomEase, EasePack, CustomWiggle,… |
| `gsap-utils` | greensock/gsap-skills | Official GSAP skill for gsap.utils — clamp, mapRange, normalize, interpolate, random, snap, toArray, wrap, pipe. |
| `gsap-performance` | greensock/gsap-skills | Official GSAP skill for performance — prefer transforms, avoid layout thrashing, will-change, batching. |
| `gsap-react` | greensock/gsap-skills | Official GSAP skill for React — useGSAP hook, refs, gsap.context(), cleanup. Use when the user wants animation in React or Next.js, or asks about GSAP with React, useGSAP, or cleanup on unmount. |
| `gsap-frameworks` | greensock/gsap-skills | Official GSAP skill for Vue, Svelte, and other non-React frameworks — lifecycle, scoping selectors, cleanup on unmount. |

## 5. Three.js and WebGL

Default for live 3D: works in every browser. Start at `threejs-web`. Skip 3D when a rendered film does the job, and always ship a still fallback.

| Skill | Repository | What for and when |
|---|---|---|
| `3d-website-builder` | Motionsites-AI/claude-skill | Build a 3D website, a real page with a live, interactive 3D scene (three.js / WebGL) that visitors can turn, scroll through or play with, for a product, brand, shop, clinic, portfolio or event. |
| `threejs-web` | cesartevisual/threejs-skills | Plan and implement complete Three.js web experiences, or select focused skills for an existing 3D feature. |
| `threejs-scene` | cesartevisual/threejs-skills | Build or correct Three.js scene hierarchies, camera framing, coordinate transforms, and responsive renderer lifecycles. |
| `threejs-geometry` | cesartevisual/threejs-skills | Choose Three.js primitives, BufferGeometry, InstancedMesh or BatchedMesh, and author dimensioned static GLB meshes with Forma. |
| `threejs-materials` | cesartevisual/threejs-skills | Implement Three.js PBR materials, texture mapping, transparency, and color-management fixes. |
| `threejs-lighting` | cesartevisual/threejs-skills | Light Three.js scenes using environment maps, direct lights, baked light, cascaded sun shadows, and tuned shadow maps, including shadow changes after upgrades. |
| `threejs-shaders` | cesartevisual/threejs-skills | Write and debug Three.js GLSL shaders, custom material effects, uniforms, and shader deformation. |
| `threejs-animation` | cesartevisual/threejs-skills | Implement Three.js animation clips, skeletal animation, transitions, scroll timelines, and frame-independent motion. |
| `threejs-interaction` | cesartevisual/threejs-skills | Implement Three.js pointer picking, orbit, first-person and follow cameras, pointer lock, gamepad and touch input, object dragging, selection, and synchronized HTML controls. |
| `threejs-assets` | cesartevisual/threejs-skills | Load, validate, compress, cache, and release glTF models, textures, HDR environments, decoder assets, and user-supplied 3D files, including Blender-to-GLB handoffs and glTF-Transform optimization. |
| `threejs-particles` | cesartevisual/threejs-skills | Build Three.js particle systems, point clouds, Gaussian splats, large repeated datasets, and CPU or GPU simulations. |
| `threejs-postprocessing` | cesartevisual/threejs-skills | Add or debug Three.js bloom, antialiasing, ambient occlusion, depth effects, and render-target composition. |
| `threejs-product-viewer` | cesartevisual/threejs-skills | Build Three.js product viewers with material variants, camera presets, hotspots, configuration state, and image export. |
| `threejs-r3f` | cesartevisual/threejs-skills | Build or fix React Three Fiber scenes, Drei helpers, Suspense loading, events, React lifecycle, and Fiber 9 or 10 renderer setup (WebGPU or /legacy). |
| `threejs-html` | cesartevisual/threejs-skills | Integrate Three.js with responsive HTML, Next.js or other frameworks, scroll sections, overlays, and multiple views. |
| `threejs-physics` | cesartevisual/threejs-skills | Integrate Rapier or another physics engine with Three.js, including colliders, character controllers, fixed timesteps, and render synchronization. |
| `threejs-audio` | cesartevisual/threejs-skills | Add Three.js spatial audio, user-controlled playback, listener movement, and audio lifecycle handling. |
| `threejs-game` | cesartevisual/threejs-skills | Build playable Three.js games: game loop and state, input actions, character controllers, follow cameras, collisions, spawning, HUD, pause, and playtests. |
| `threejs-xr` | cesartevisual/threejs-skills | Implement Three.js VR or AR sessions, XR input, reference spaces, hit testing, and session lifecycle. |
| `threejs-spatial-data` | cesartevisual/threejs-skills | Integrate Three.js BIM/IFC, GIS, CAD, 3D Tiles, measurements, clipping, and large-coordinate datasets. |
| `threejs-upgrade` | cesartevisual/threejs-skills | Upgrade Three.js or React Three Fiber versions, fix deprecation warnings, and verify renamed APIs, removed addons, and visual changes after a version bump. |
| `threejs-deployment` | cesartevisual/threejs-skills | Prepare and verify Three.js web builds, asset hosting, decoder paths, caching, and deployment compatibility. |
| `threejs-debugging` | cesartevisual/threejs-skills | Diagnose Three.js black canvases, missing meshes, wrong colors, flicker, picking bugs, and context loss. |

Outside this folder: `img2threejs` (user level): one image to a 3D model.

## 6. WebGPU and advanced shaders

Only when the effect cannot be done in WebGL and the visitors have WebGPU. The linegel pack is written for three.js r185 WebGPU/TSL: do not mix its code into a `WebGLRenderer` scene. Start at `threejs-choose-skills`.

| Skill | Repository | What for and when |
|---|---|---|
| `threejs-webgpu` | cesartevisual/threejs-skills | Build or migrate Three.js WebGPURenderer, TSL node materials, GLSL-to-TSL ports, GPU compute, and WebGPU parity or first-frame issues. |
| `threejs-choose-skills` | linegel/threejs-complete-set-of-skill | Route multi-system Three.js WebGPU/TSL work to the smallest causal skill set. Use when a request spans multiple systems, needs shared pass/output ownership, or needs scene-wide performance coordination. |
| `threejs-compatibility-fallbacks` | linegel/threejs-complete-set-of-skill | Fallback unavailable WebGPU features through an isolated compatibility branch. |
| `threejs-image-pipeline` | linegel/threejs-complete-set-of-skill | Coordinate Three.js WebGPU/TSL final-image graphs. Use when effects share scene-pass signals or output ownership, when choosing MRT versus reconstruction or narrow passes, when admitting temporal history, or… |
| `threejs-exposure-color-grading` | linegel/threejs-complete-set-of-skill | Meter and grade scene-linear Three.js WebGPU images. Use for choosing fixed or automatic exposure; adapting EV on the GPU; assigning tone-map and output conversion; or placing and validating 3D LUTs. |
| `threejs-bloom` | linegel/threejs-complete-set-of-skill | Bloom scene-linear HDR in Three.js WebGPU/TSL. Use when choosing optical full-scene glare, selective or hybrid contributors, transparent contribution blending, or viewport, exposure, and performance gates for… |
| `threejs-ambient-contact-shading` | linegel/threejs-complete-set-of-skill | Ground indirect lighting with ambient visibility in Three.js r185 WebGPU/TSL. |
| `threejs-scalable-real-time-shadows` | linegel/threejs-complete-set-of-skill | Fit scalable directional cast shadows in Three.js r185 WebGPU/TSL. |
| `threejs-camera-controls-and-rigs` | linegel/threejs-complete-set-of-skill | One-writer camera rigs for Three.js WebGPU. Use for bounds-derived perspective or orthographic framing; control and cinematic handoffs; temporal jitter and reset ownership; or camera-relative large-world… |
| `threejs-dynamic-surface-effects` | linegel/threejs-complete-set-of-skill | State-transition screen-space surface effects for Three.js WebGPU/TSL. |
| `threejs-particles-trails-and-effects` | linegel/threejs-complete-set-of-skill | Representation-first Three.js WebGPU/TSL particles, ribbon or history trails, and effects. |
| `threejs-object-sculptor` | linegel/threejs-complete-set-of-skill | Sculpt reference-image objects into procedural Three.js models. |
| `threejs-procedural-fields` | linegel/threejs-complete-set-of-skill | Procedural fields for coherent scalar and vector causes in Three.js WebGPU/TSL. |
| `threejs-procedural-geometry` | linegel/threejs-complete-set-of-skill | Procedural geometry compilation for Three.js WebGPU/TSL. Use when a task needs an indexed mesh writer, contour-derived terrain or terraces, profile or branch sweeps, or a BatchedMesh, InstancedMesh, or… |
| `threejs-procedural-materials` | linegel/threejs-complete-set-of-skill | Procedural materials for coherent NodeMaterial PBR systems in Three.js WebGPU/TSL. |
| `threejs-procedural-motion-systems` | linegel/threejs-complete-set-of-skill | Animate semantic state with deterministic Three.js WebGPU/TSL motion. |
| `threejs-procedural-buildings-and-cities` | linegel/threejs-complete-set-of-skill | Compile procedural buildings, cities, and semantic site assemblies in Three.js r185 WebGPU/TSL. |
| `threejs-procedural-creatures` | linegel/threejs-complete-set-of-skill | Compile procedural creatures for Three.js WebGPU/TSL. Use for generated body surfaces, semantic rigs or creature locomotion, or repeated procedural populations. |
| `threejs-procedural-planets` | linegel/threejs-complete-set-of-skill | Scale procedural planetary bodies in Three.js r185 WebGPU/TSL. |
| `threejs-procedural-vegetation` | linegel/threejs-complete-set-of-skill | Compile procedural vegetation for Three.js WebGPU/TSL. Use for dense grass and ground-cover populations, structured tree growth and rooted wind, or terrain-aware ecological placement. |
| `threejs-rain-snow-and-wet-surfaces` | linegel/threejs-complete-set-of-skill | Couple Three.js WebGPU/TSL rain, snow, and wet surfaces. Use for airborne precipitation motion, physical surface deposition, persistent snow or wetness state, weather-driven ripple normals, or impact splashes. |
| `threejs-sky-atmosphere-and-haze` | linegel/threejs-complete-set-of-skill | Build sky, atmosphere, and haze in Three.js WebGPU/TSL. Use for authored sky/fog, planetary scattering, depth-aware aerial perspective, or atmosphere-derived sun/sky lighting. |
| `threejs-spectral-ocean` | linegel/threejs-complete-set-of-skill | Synthesize broad-band offshore seas with spectral FFT cascades in Three.js WebGPU/TSL. |
| `threejs-water-optics` | linegel/threejs-complete-set-of-skill | Solve bounded and coastal water in Three.js WebGPU/TSL. Use for parametric waves, local heightfields, bathymetric wave transport, wet/dry shallow water, two-way body coupling, external free-surface… |
| `threejs-volumetric-clouds` | linegel/threejs-complete-set-of-skill | Build volumetric clouds in Three.js WebGPU/TSL. Use for weather-shaped density, bounded cloud raymarching, cloud optical-depth shadows, cloud-specific temporal reconstruction, or causal cloud precipitation… |
| `threejs-black-holes-and-space-effects` | linegel/threejs-complete-set-of-skill | Build curved-ray space effects in Three.js WebGPU/TSL. Use for artistic ray bending, Ellis wormholes, Schwarzschild black-hole lensing, accretion disks, physical thin-disk transport, or requests that need the… |
| `threejs-visual-validation` | linegel/threejs-complete-set-of-skill | Validate Three.js WebGPU/TSL implementations against falsifiable claims. |
| `threejs-debugging-webgpu` | linegel/threejs-complete-set-of-skill | Diagnose unexpected Three.js WebGPU/TSL runtime, rendering, API, asset, or version behavior. |

## 7. React and Next.js

Only for React projects, this repository's store included. With GSAP use `gsap-react` (`useGSAP` cleans up).

| Skill | Repository | What for and when |
|---|---|---|
| `vercel-react-best-practices` | vercel-labs/agent-skills | React and Next.js performance optimization guidelines from Vercel Engineering. This skill should be used when writing, reviewing, or refactoring React/Next.js code to ensure optimal performance patterns. |
| `next-performance`, `next-bundle-optimizer` | vercel/next.js | Find why a Next.js app is slow; shrink its JavaScript. Need Next.js 16. |

Outside this folder: `website-development-foundation` picks between React, Next.js, shadcn/ui, Tailwind, Ant Design and Three.js. Sources are in `TOOLKIT-REGISTRY.md`.

## 8. Performance

Measure first. Fewer kilobytes in the first screen beats clever code.

| Skill | Repository | What for and when |
|---|---|---|
| `threejs-performance` | cesartevisual/threejs-skills | Profile and optimize Three.js frame time, shader compile stalls, draw calls, GPU workload, asset memory, and resource leaks. |
| `debug-optimize-lcp` | ChromeDevTools/chrome-devtools-mcp | Why the main content appears late. Needs the `chrome-devtools` MCP server. |
| `fix-layout-shift` | emilkowalski/skills | Fix interfaces that move when they shouldn't, in one component or across a whole app — content that jumps when fonts, images, or data arrive, buttons that move right before you click them, text that jitters… |

Outside this folder: See also `gsap-performance` and the performance part of `improve-animations`.

## 9. Accessibility and responsive

Run before every handover.

| Skill | Repository | What for and when |
|---|---|---|
| `web-design-guidelines` | vercel-labs/agent-skills | Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against best practices". |
| `a11y-debugging` | ChromeDevTools/chrome-devtools-mcp | Accessibility audit in a live browser. Needs the `chrome-devtools` MCP server. |
| `mobile-native` | emilkowalski/skills | Make a web app feel native on a phone — the small CSS and meta-tag fixes that separate "a website in a browser" from something that feels installed. |
| `threejs-accessibility` | cesartevisual/threejs-skills | Make Three.js interactions usable with keyboards, assistive technology, reduced motion, and non-3D fallbacks. |
| `break-ui` | emilkowalski/skills | Try to break a piece of UI by feeding it worst-case data — long names, unbreakable emails, one-letter names, missing fields, huge counts, zero items, long labels, non-Latin text, emoji, extreme numbers — then… |

## 10. Browser and visual testing

Playwright for clicking and screenshots, Chrome DevTools for speed and audits. Both are installed; never add another copy.

| Skill | Repository | What for and when |
|---|---|---|
| `threejs-testing` | cesartevisual/threejs-skills | Test Three.js features with browser checks, deterministic visual fixtures, lifecycle tests, and device-specific evidence. |
| `chrome-devtools` | ChromeDevTools/chrome-devtools-mcp | Speed traces and Lighthouse through the MCP server. |

Outside this folder: `playwright-cli` (Microsoft, user level): clicking through, screenshots, sizes.

## 11. Selling and search

These are links in `skills/` to the same skills one level up: edit them there, there is only one copy.

| Skill | What for and when |
|---|---|
| `copywriting`, `cro`, `ads-landing` | Text that sells, why visitors leave, pages behind ads |
| `seo-project-setup`, `keyword-research`, `keyword-clustering`, `seo-audit`, `seo-report`, `seo-coach` | Search: set up, find words, map them to pages, audit, report |
| `local-seo`, `ai-visibility-audit` | Google Maps, and answers of AI assistants |
| `geo-optimizer` | Scores a page 0-100 for how well AI search can read and cite it. Free; uses the `geo-optimizer` MCP server. `geo fix --apply` and `geo citations` only after the owner agrees |

Linked the same way: `ui-ux-pro-max`, `motion-sites`, `website-preview`, `website-development-foundation`. Copied here from the user level: `awesome-design`, `impeccable`, `playwright-cli`. Fetched by `scripts/setup-toolkit.sh` into `ai-design-skills/`: `taste-skill` (`design-taste-frontend`) and `img2threejs`.

## Overlaps

- `threejs-*` from cesartevisual (WebGL first) and linegel (WebGPU only) cover similar ground: choose one pack per project.
- Both packs have a `threejs-debugging`; linegel's is kept as `threejs-debugging-webgpu`, so links to it inside that pack mean this folder.
- `design-taste-frontend`, `frontend-design` and `impeccable` all steer the look. The first sets the direction, the last polishes; do not let them restart each other.
- `emil-design-eng` decides, GSAP carries it out.
- Where a skill and the owner's taste in `SKILL.md` disagree, the owner wins.

## Added 2026-12-31

| Skill | Repository | What for and when |
|---|---|---|
| `hallmark` | Nutlope/hallmark | Rules and a checker that keep a new page from looking generated. New builds only |
| `writing-guidelines` | vercel-labs/agent-skills | Review of interface text |
| `react-view-transitions`, `composition-patterns` | vercel-labs/agent-skills | React projects only |
| `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize` | vercel-labs/agent-skills | Publishing on Vercel, only when the owner asks to publish |
| `react-native-skills` | vercel-labs/agent-skills | Native phone apps |

## Also added 2026-12-31

All of these are here, in `skills/<name>/SKILL.md`: open with Read.

| Skills | Repository | What for |
|---|---|---|
| `humanizer` | blader/humanizer | Every text on the page: takes out AI-sounding writing |
| `site-architecture`, `schema`, `copy-editing`, `ai-seo`, `programmatic-seo`, `link-building`, `analytics`, `ab-testing`, `conversion-tracking` | coreyhaines31/marketingskills | Pages and menus, structured data, text pass, being found, measuring |
| `pricing`, `popups`, `signup`, `onboarding`, `paywalls`, `lead-magnets`, `free-tools`, `referrals`, `marketing-psychology`, `product-marketing`, `competitors` | same | What the page offers and why people act |
| `aso`, `attribution`, `churn-prevention`, `co-marketing`, `cold-email`, `community-marketing`, `competitor-profiling`, `content-strategy`, `directory-submissions`, `emails`, `events`, `image`, `influencer-marketing`, `launch`, `marketing-council`, `marketing-ideas`, `marketing-loops`, `marketing-plan`, `prospecting`, `public-relations`, `revops`, `sales-enablement`, `sms`, `social`, `video` | same | Marketing around the site, only when asked |
| `canvas-design`, `theme-factory`, `algorithmic-art`, `webapp-testing`, `web-artifacts-builder` | anthropics/skills | Posters, themes, generated art, browser tests |
| `academy-guide`, `brand-guidelines`, `discernment-nudge`, `internal-comms`, `mcp-builder`, `slack-gif-creator` | anthropics/skills | Not for websites; kept because the owner asked for the whole set. `brand-guidelines` is Anthropic's own brand: never use it for a client |

## Names that changed upstream

`review-animations`, `find-animation-opportunities`, `animation-performance` → `improve-animations`. `animate` → `emil-design-eng`. `react-best-practices` → `vercel-react-best-practices`.

## This repository

The store is Next.js 14 with React 18 and Tailwind. It has no GSAP or Three.js: add a dependency only when a task needs it. Client previews are plain HTML, CSS and self-hosted GSAP. Three.js, React Three Fiber and WebGPU are not needed by either today.
