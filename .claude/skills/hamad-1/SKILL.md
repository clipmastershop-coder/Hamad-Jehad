---
name: hamad-1
description: The user's saved video style "حمد ١" (Hamad 1). Use when they ask for ستايل حمد ١, حمد 1, Hamad 1, or "نفس الستايل" on a talking-head video - speaker cut out in front of real footage panels, zooming camera, one huge Arabic key word per phrase, music and hits.
---

# حمد ١ (Hamad 1)

Vertical 1080x1920, 30 fps talking-head edit. Approved by the user on 2026-12-24. Build it with the `hyperframes` skill. `scripts/gen.mjs` is the finished first video: keep its look, replace its timings, words and clips.

## The look
- **Opening:** the original footage full screen, then the camera pulls back (0.35-1.05 s) into the dark studio.
- **Speaker:** cut out, 730 px wide, on a dark world: gray (neutral), red (problem), blue (solution).
- **Behind the speaker:** a real video that matches the phrase, in a rounded 960x1400 panel with slight 3D tilt and drift. Three floating screens for the "system" idea.
- **Full-screen cutaways** without the speaker, about 5 per video.
- **Camera:** every phrase zooms in or out (scale 1.0-1.6) with a small rotation and a 0.2 s blur at the cut. Close-up on questions. Shake and flash on the shock word.
- **Text:** Alexandria font. A 58 px intro line, then one huge word (140-240 px) on the exact spoken time. Behind the head with a panel, at chest height (centre y 1625) in close-ups, centred on cutaways. Never over the mouth, no second caption track, Arabic letters never split.
- **Sound:** original voice, whoosh on cuts, thud on key words, music that starts tense and lifts at the solution, ducked under the voice.
- **Ending:** ClipMaster logo in white on dark, product name, "الرابط في البايو".

## Rules
- The face stays the real footage: no retouching, generation, reshaping or mirroring. Light and colour matching only.
- Keep recognizable places (such as Riyadh) and other people in framed panels or in cutaways; never composite the speaker as if they were there.
- The user rejected: cartoon or drawn art, mirrors and frames that shrink the speaker, thick rounded fonts, flat bright colours, stickers and crosses, and a still face on an empty background.

## Steps
1. Work in a scratch folder. Transcribe with word timestamps (ElevenLabs `/v1/speech-to-text`, `scribe_v1`).
2. Cut out the speaker: HyperFrames `remove-background` to alpha webm. Check frames zoomed in on a flat colour; clean leftover car seat or hair fringe. `scripts/grade.py` then matches light and fades the lower edge (`assets/cut2.webm` to `assets/man.webm`).
3. Get footage. Prefer clips the user sends from their own salon, then coverr.co (`scripts/broll.txt` lists those used; find others in its sitemap, its robots.txt disallows `?q=` search). Skip clips watermarked "coverr+". Tell the user which clips are AI-generated.
4. Fonts: `@fontsource/alexandria` arabic 300, 600 and 700 woff2 into `assets/fonts/`. Logo: ask the user if it is not at hand (`assets/logo.jpg`).
5. In `gen.mjs` edit `B` (clips), `W(...)` (words), `S` (colour worlds), `C` (camera). Run `node gen.mjs clips && node sfx.mjs`.
6. Music: ElevenLabs `/v1/music` uses the user's credits, so say so. Duck it with ffmpeg `sidechaincompress` against the voice into `assets/music.wav`.
7. `lint`, then `snapshot --at` one time per scene and look at them before the full render (about 5 minutes, in the background). Encode at about 9 Mb/s and send the MP4.
