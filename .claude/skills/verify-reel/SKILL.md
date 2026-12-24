---
name: verify-reel
description: Check a finished reel, short or ad and its caption before handing it over or publishing it. Use at the end of every video job and before any caption is delivered - catches internal notes left in the caption, markdown marks, unproven numbers, wrong size, missing or badly levelled sound, clipped Arabic text and misspelled words.
---

# Verify a reel

Added because a reel was published with internal notes ("نص على غلاف الريل", "أول تعليق تثبّته") inside its caption.

1. Put ONLY the text to publish in `caption.txt`. Cover text, pinned comment, TikTok version and advice go in separate files or separate messages, so one copy never includes them.
2. Run `python3 .claude/skills/verify-reel/scripts/check.py --caption caption.txt --video reel.mp4`. Fix every FAIL and run it again.
3. Look at the picture: extract one frame per scene plus the first and last (`ffmpeg -ss <t> -i reel.mp4 -frames:v 1 f.png`) and open them. Check:
   - no Arabic letter cut off or split, no text over the mouth or outside the frame
   - every word on screen spelled right and the same as what is said
   - the face is the real footage, unaltered
   - the logo and the closing call to action are present
4. Transcribe the final sound if a transcription tool is available, and compare it with the script. Say so if this was skipped.
5. The keyword to comment must be the same in the voice, on screen and in the caption.
6. Each WARN about a number or promise: ask the user for proof, or offer the wording without it. Never decide it is true yourself. This includes numbers inside the video.
7. Compare the look with `docs/BRAND.md`.

Report briefly in the user's language: what passed, what was fixed, what still needs their decision. Never publish without their approval. You cannot hear the result, so say that the final listen is theirs.
