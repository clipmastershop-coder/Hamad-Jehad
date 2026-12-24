---
name: cut-mistakes-ar
description: Find and cut spoken mistakes in the user's Arabic talking-head recordings - stutters, repeated words, abandoned sentences and re-recorded takes - with every cut reviewed before it is made. Use for "قص الغلط", "شيل الإعادات", "نضّف الحكي", "خلّي أحسن إعادة", or a raw Arabic take with retakes. For plain pauses use ffmpeg-skill.
---

# Cut spoken mistakes in Arabic

Order: this skill on the raw take, then pauses (`ffmpeg-skill`, `silence.py`), then the style edit (`hamad-1`).

1. **Transcribe with word times.** JSON shaped `{"words":[{"text","start","end","type"}]}`. ElevenLabs `/v1/speech-to-text` with `timestamps_granularity=word` gives exactly this; it uses the owner's credits, so say so first. Transcribers often tidy up stutters: set `no_verbatim=false` where offered, and treat a very clean transcript with suspicion.
2. **Find.** `python3 scripts/find.py words.json --out candidates.json` prints each candidate with its context.
3. **Review every one.** The script only matches words. Keep repetition said for effect ("كتير كتير", "لا لا"), lists, and a line repeated as a hook. For a retake keep the last complete one, unless an earlier one is better. Also read the whole transcript: a sentence restarted in different words is not detected.
4. **Get approval.** Show the owner a short numbered list: the time, what goes, what stays. Skip this only if they asked you to decide.
5. **Cut.** Write the approved ones as `{"cuts":[{"start":1.2,"end":2.5}]}`, then
   `python3 scripts/apply.py take.mp4 words.json cuts.json --out clean.mp4`
   It also writes `clean.words.json` with the new times, ready for the text on screen. The source is never changed.
6. **Check.** Look at a frame on each side of every join, and transcribe the result again if credits allow. Hide a visible jump with a zoom or a cutaway. You cannot hear it, so the final listen is the owner's.

HDR phone footage: convert it to SDR with `ffmpeg-skill` before cutting.
