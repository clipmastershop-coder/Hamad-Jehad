---
name: reel-cover
description: Make the cover image for the user's Instagram Reel, TikTok or Short from a real frame of their video, with one huge Arabic word in their brand look, safe for the profile grid crop. Use for "غلاف الريل", "اعمل غلاف", "cover", "thumbnail", or when a finished reel has no cover yet.
---

# Reel cover

One real frame, one small line, one huge word. Read `docs/BRAND.md` first.

1. **Choose the frame.** `node scripts/cover.mjs sheet reel.mp4 --out sheet.png` shows 12 frames with their times. Prefer the clean source clip, because the finished reel already has text on it. Pick open eyes, a strong expression, a sharp picture and free space above or below the face. The face is never generated or retouched.
2. **Write the words.** The big word is one or two words that name the problem or the surprise, not the topic ("فاضي؟" rather than "إدارة الصالون"). The small line is up to four words and leads into it. Do not repeat the caption's first line. No numbers or promises without proof.
3. **Make two or three options** that differ in idea, not only in colour:
   `node scripts/cover.mjs make clip.mp4 --at 3.2 --small "صالونك اليوم" --big "فاضي؟" --color red --pos bottom --out cover-1.png`
   `--color` white (neutral), red (problem), blue (solution). `--pos` top or bottom, whichever is away from the face. `--focus 0-100` moves a wide frame's crop left or right.
4. **Look at both files.** `cover-1.png` is 1080x1920 for upload; `cover-1.grid.png` is the small 3:4 crop shown on the profile. Check that no text touches the face, every letter is joined and complete, and the word reads at the small size.
5. Send the options as images and recommend one. Cover words stay out of the caption.

Text stays inside the central 4:5 area, so it survives the 3:4 and 4:5 crops. A square crop can cut it.
