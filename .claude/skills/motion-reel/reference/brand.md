# Brand discovery

Run this only when the brief names a brand, a website or a repo the reel is for. It takes minutes and it decides what the reel is allowed to say and look like.

## Where it plays

Ask with the rest of the brief if it isn't stated: a website hero or section (autoplays muted, loops), a social post (sound on, no loop), or both. A muted autoplay changes the design: the music can't carry meaning, the first frame is the poster, and the last frame has to lead back into the first.

## Sources, newest first

A local checkout can be months behind the live site. Pull the repo (or read the deployed site) before trusting anything in it.

- **Copy.** The landing page and marketing components. Collect every line the reel might use, verbatim, with its file and line, into `<reel-dir>/brand.md`. On-screen text comes only from that list; tagline fragments stay fragments of the real line.
- **Typefaces.** Font links in `index.html`, `@font-face` rules, local font files, Tailwind `fontFamily`. Copy local files into `public/fonts`; load Google fonts with `@remotion/google-fonts`. Check a display face's lowercase glyphs before using them.
- **Colour.** CSS variables, Tailwind `colors`, theme files, button and card styles. Note the page background: the reel's background should match it exactly so an embedded reel has no visible box.
- **Marks and assets.** Logo files (prefer the largest raster or an SVG), product imagery, illustrations. Copy them under `public/`.
- **The live page.** A full-page screenshot with the headless Chrome that Remotion downloads (`node_modules/.remotion/chrome-headless-shell/...`) or any local Chromium: `--headless --screenshot=<file> --window-size=1920,<height> <url>`.

## Into the treatment

The brand's typefaces and palette are fixed inputs; the real-world reference has to work with them rather than replace them. Put the brand name in `treatment.json` as `"brand"` so the reel log compares reels for the same brand on everything except palette and type.
