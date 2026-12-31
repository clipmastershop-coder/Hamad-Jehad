---
name: earshot
description: Check the sound of a finished video or audio file by analysis - loudness, silent gaps, thin or mono mix, whether effects land on the cuts - and compare two versions or pick the best sound effect from a folder. Use for "افحص صوت الريل", "كيف الصوت", "الموسيقى عالية", "أي مؤثر أنسب", "earshot", and on reels with music or effects before verify-reel. Not for voiceover, and not for new effects (real-sfx).
---

# Earshot

Open-source tool by Leon Lin (MIT), run locally. The code was reviewed at the commit pinned in `scripts/setup.sh`; review again before changing the pin.

## Setup
Once per new container, about 1.5 GB of packages plus about 1.1 GB of models: `bash .claude/skills/earshot/scripts/setup.sh`. It prints the path of the command, called `E` below. Run at most two commands at once and set `EARSHOT_THREADS=2`.

## Check a reel
1. `$E critique reel.mp4` - verdict and fixes, most important first.
2. `$E timeline reel.mp4 --detail high` - what happens when, and sync to the cuts. For animation, pass the known times with `--cues`.
3. `$E sheet reel.mp4 -o sheet.png` - open the picture and look at it.
4. After a fix: run critique again on the new file.

Also: `$E ab old.wav new.wav` compares versions, `$E rank "a fast air whoosh" folder/` picks an effect (describe the sound in English), `$E measure file` gives the exact meters.

## Reading the result
- Trust the measurements: loudness, peaks, gaps, times.
- Treat the names of sounds as guesses. Under a voiceover it calls speech "notification ding" or "chat message pop". Never report those as facts.
- The verdict compares with seven product launch films, not talking or local-service ads. "Thin bottom", "nearly mono" and "stop-downs" are style tips; do not change an approved mix for them alone.
- It does not understand words. Check the voiceover text by transcription.
- It cannot judge taste. The final listen is the owner's.

## Never
- Never run `earshot llm`: it uploads the audio to Google. Only if the owner explicitly agrees.
