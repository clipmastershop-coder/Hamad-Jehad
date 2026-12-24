---
name: effectcraft
description: Motion graphics for the user's videos with EffectCraft (open-source, After Effects-class, driven over MCP) - 3D camera flights between scenes, motion blur, glow, bursts, animated Arabic key words, transparent overlays for talking-head footage. Use when making or enlivening one of their videos.
---

# EffectCraft

The user asked on 2026-12-24 to use it in upcoming videos to make them livelier. It adds motion; it does not replace the saved looks (`hamad-1`) or the real footage. The face is never altered.

## Setup (once per container)
`bash scripts/install.sh` clones the reviewed commit and builds the CLI (about 20 minutes on 4 cores; run it in the background first). If GitHub refuses the clone, ask for read access to `storytold/effectcraft`.

Fonts: install Alexandria as TTF in `~/.local/share/fonts` (`@fontsource/alexandria` ships woff2 split into arabic and latin: merge each weight with fontTools), then `fc-cache -f`.

## Use
`scripts/mcp.py` starts a headless MCP session confined to `$EC_WORK/in` (read) and `$EC_WORK/out` (write). `scripts/demo.py` is the finished 8 s demo: copy it and replace its words, times and colours.

    EC_WORK=/path/to/scratch python3 scripts/demo.py          # contact sheet only (seconds)
    EC_WORK=/path/to/scratch python3 scripts/demo.py render   # silent mp4

- Look at the contact sheet before every full render. 240 frames at 1080x1920 took about 2.5 minutes on CPU.
- Discover parameters with `describe_command` and `list_effects`.
- Easing is baked as one key per frame with linear interpolation, so overshoot and slams are exact.
- Arabic: animate whole words, never per character (it splits the joined letters). Pass `direction='rtl'` when a line mixes Arabic and Latin.
- White key words: coloured glow text on the same colour world is hard to read.
- For footage: import it from `in/`, or export the graphics with alpha (`format='prores', proresProfile='4444', channels='rgba'`; not tried yet) and overlay with ffmpeg.
- Sound is mixed afterwards with ffmpeg: whoosh on camera flights, thud on key words, soft music.
