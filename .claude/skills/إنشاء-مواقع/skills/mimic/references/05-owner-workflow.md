# 05 · Reference site to the owner's own brand

The owner's standing workflow. It wins over the defaults in the other files: mode **F** (redesign from DNA), for **WSCAN** unless they name another brand. A pixel copy is not the goal; the reference's rules, rebuilt for their brand, are.

## Limits
- Never take the reference's source code, logo, trademarks, text, photos, video, icons or licensed fonts. Skip pipeline step 2.5: do not run `copy-assets.mjs` unless the owner says they own or may use that site's assets.
- Screenshots of the reference are for study. Keep them in the git-ignored `.website-previews/`, never in a commit or a delivered page.
- Take principles from several places in the reference, then change the composition enough that nobody would mistake one site for the other.
- Stop at logins, CAPTCHAs, paywalls and bot protection.

## Steps
1. **Capture.** `node scripts/capture.mjs --url <ref> --out .website-previews/<domain>/reference --pages 12`. It follows the site's public links and reports what it left out. Look at every full-page screenshot, then open menus, hovers, forms and sliders with Playwright: the script does not see those states. `scriptedMotion` lists what moves; get exact curves with `lib/motion-sample.js` or `lib/scroll-scrub.js`.
2. **Write the design system** in `design-system.md` beside the capture: grid and containers, type scale, spacing, colour roles, image treatment, hierarchy, components with states, motion (trigger, duration, easing, order), and how each section recomposes at 1440, 810 and 390. Mark each value observed, inferred or approximate. End with two lists: what is worth keeping and why, and what is weak.
3. **Adapt.** Read `docs/BRAND.md` for WSCAN and use only claims it allows. Swap in their colours, a font with an open licence, original images and copy, and order the sections by the business goal (try or book WSCAN). In Arabic, mirror the layout and the direction of motion.
4. **Build** section by section with tokens, following `90-clean-code.md` and the site rules in the parent `SKILL.md`. On an existing site keep every link, form and function working.
5. **Compare.** Put the reference and the build side by side at the three sizes. Fix unintended differences in proportion, spacing, type size, rhythm and motion; list the intended ones. For parts meant to match, `capture.mjs --map map.json` (`{"reference selector": "our selector"}`), delete the colours and `screenshot` that differ on purpose, then `verify.mjs` must be green. Where `verify.mjs` cannot judge (hero composition, brand feel), say it was judged by eye.
6. **Report** kept, changed and new, and what could not be inspected. Never say "identical".

If a `fetch` fails behind a proxy, set `NODE_USE_ENV_PROXY=1`.
