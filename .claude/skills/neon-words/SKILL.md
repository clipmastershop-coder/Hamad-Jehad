---
name: neon-words
description: The "Edited with Instories" look for the user's talking-head videos - one huge glowing neon-lime Arabic word behind the head, a second at chest height, small white joining words, zoom on every phrase, music and hits, over their own real background. Use for ستايل نيون, كلمات نيون, "زي instories", "الكلمة ورا راسي", neon captions or text-behind-head.
---

# ستايل نيون (Neon words)

Vertical 1080x1920, 30 fps. The user asked for this look on 2026-12-24 from an instories.app ad. Build with the `hyperframes` skill.

## The look
- The user's own footage fills the frame, slightly darkened behind them. No studio, no stock footage, no cards.
- Each phrase: one key word up to 300 px in neon lime (`#d6f54a`, soft glow) that sits BEHIND the head, and often a second one (up to 230 px) on the chest. Small white 60 px words join them. Every word lands on its spoken time.
- Zoom in or out on every phrase with a very short blur. Whoosh on cuts, soft thud on words.

## Steps
1. Clean the source as in `hamad-1` step 1 (sound and natural colour, no face enhancement). Then cut pauses and mistakes, and only then continue, so every layer shares one timeline. Save the result as `assets/bg.mp4` (1080x1920) and its sound as `assets/voice.wav`.
2. Run HyperFrames `remove-background` on `assets/bg.mp4` to `assets/cut.webm`. It must have the same length and colours as `bg.mp4`. Check the hair on about 20 frames over a flat colour; objects behind the head must not be kept in the cutout.
3. Transcribe with word timestamps and compare with what is said. Write `reel.json` (`scripts/example-reel.json` is the first video): `duration`, `accent`, and `phrases` with `start`, `end`, optional `top` and `chest` lines (`small`/`at`, `big`/`bigAt`, `after`/`afterAt`, `size`), optional `y` and `y2` centres. Pick the word that carries the meaning as `big`.
4. Fonts: `@fontsource/alexandria` arabic and latin, 600 and 700 woff2, in `assets/fonts/`. Optional `assets/music.wav`, quiet and ducked under the voice.
5. `node gen.mjs && node sfx.mjs`, `lint`, then `snapshot --at` near the end of EVERY phrase and look at each one.
6. Render in the background, encode at about 9 Mb/s, -14 LUFS, then use `verify-reel`.

## Check every time
- The head may hide the lower edge of a word but never the dots of a letter: hidden dots turn يخجل into يخحل. Raise that phrase with `y` (about 305) when the word has ب ج ي in the middle.
- Nothing over the mouth or eyes. Chest words start below the chin (`chestY` 1560 for a selfie framing).
- Latin words are wider: no letter outside the frame.
- Numbers on screen, such as a percentage, need the user's proof before use in an ad.
