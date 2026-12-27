---
name: copy-style
description: Learn the editing style of a reel the user likes and apply it to their own footage - measures cuts, rhythm, camera, colour, captions and sound, saves it as a named reusable style, then builds the new video. Use for "انسخ ستايل هالفيديو", "بدي متل هالريل", "تعلّم هالستايل", "ستايل متل", "copy this style", or a reference reel plus their own clip. Exact frame-by-frame remake is reverse-any-video.
---

# نسخ ستايل ريل (copy-style)

A reference reel goes in, a named style file comes out, and the user's own video is built from it. Learn the technique only: pacing, framing, text behaviour, transitions, sound design. Never reuse the reference's footage, voice, music, script, logo or handle.

`scripts/` comes from ReelMimic (MIT, github.com/edenfunf/reelmimic, commit 0c3bfa1; licence beside it).

## 1. Get the reference
- Best input: the video file or a phone screen recording **with sound**. One screenshot shows the look but not the motion: say so and ask for the recording.
- Instagram links usually refuse downloads. Try once, then ask for a screen recording. Never ask for their login.
- Check first that `styles/` does not already hold the style they mean. `حمد ١` is `hamad-1` and the neon look is `neon-words`: use those.

## 2. Measure
Work in the scratchpad, outside git:

```bash
python3 -m venv <work>/venv && <work>/venv/bin/pip install -q -r <SKILL>/scripts/requirements.txt
<work>/venv/bin/python <SKILL>/scripts/analyze.py "<file or link>" --out <work>/analysis
<work>/venv/bin/python <SKILL>/scripts/clip_strip.py <work>/analysis/<file> --range 0:2 --out <work>/hook.jpg
```

`<file>` is the `analysed` value in `report.json`. Open `sheet_1fps.jpg` and `sheet_scenes.jpg`, then make a strip for the first 2 seconds, two transitions, and each `peak_candidates` or `flashes` time. Judge motion from strips, never from one still.

Limits: BPM on a speech-only reel is meaningless, so ignore it. Soft transitions and animated graphics can hide cuts or invent them: check the list against the sheets. In a full-screen recording, ignore the Instagram buttons and caption.

## 3. Save the style
Copy `styles/_TEMPLATE.md` to `styles/<name>.md` and fill every line with a measured number or something seen in a frame. Mark guesses as guesses. Text only: no frames, video or personal data, because this repository is public.

Tell the user in 3-5 short Arabic lines what makes the reel work, and the name you saved it under.

## 4. Apply it to their video
1. Read `docs/BRAND.md`. Their font, colours and logo replace the reference's, unless they ask for its colours.
2. Clean the voice and transcribe with word timestamps, as in step 1 of `hamad-1`. No footage of their own: write the script with `ig-reel` first.
3. Map each of their sentences to a shot type from the style file. Cuts follow their speech; keep the average shot length within about 30% of the reference.
4. Build with `hyperframes` (`effectcraft` for 3D camera flights), sounds with `real-sfx`. Ask before anything that spends credits.
5. Compare the hook and the strongest moment side by side: `clip_strip.py <ours> --range a:b --vs <reference> --vs-range c:d --out vs.jpg`. If ours is weaker, fix it before handing over.
6. Finish with `verify-reel`, and `reel-cover` if there is no cover.

The speaker's face stays real footage: no generation, reshaping or mirroring. After their corrections, update the style file so the next video starts right.
