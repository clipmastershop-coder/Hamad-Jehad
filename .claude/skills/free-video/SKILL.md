---
name: free-video
description: Make realistic AI images and short video clips at no cost, including clips that move from a first frame to a last frame, for websites, reels and ads. Use for "اعمل فيديو بالذكاء الاصطناعي مجاني", "صورة مجانية", "لقطة بدون دفع", "free AI video", "image to video free", or when scroll-craft needs footage and the owner does not want to pay.
---

# Free images and video (Agnes AI)

`python3 .claude/skills/free-video/scripts/gen.py` calls Agnes AI. It only knows two models, both listed at $0 on 24 December 2026: `agnes-image-2.5-flash` and `agnes-video-2.5-flash` (720P, 4 to 12 seconds).

The price is a trial offer that can end. Before a batch, open https://agnes-ai.com/en/docs/pricing and check that the "Angel User Trial Price" of both models is still $0. If it is not, stop and tell the owner. Never switch to another model, a plan or a top-up without their approval.

## Key
Host `apihub.agnes-ai.com`, header `Authorization: Bearer`. The owner makes the key at https://platform.agnes-ai.com and saves it as a Network secret of the cloud environment; the proxy adds it. Never ask for it in chat and never store it here. HTTP 401 means that it is missing.

## Commands
```bash
G=.claude/skills/free-video/scripts/gen.py
python3 $G image "prompt" out.png --ratio 16:9 --size 2K [--ref a.png b.png]
python3 $G video "what moves, camera" out.mp4 --first a.png --last b.png --seconds 5
python3 $G video "prompt" out.mp4 --ratio 9:16
```
Each image also gets `out.png.url`, so a frame can go straight into a video. Local frames are sent inline.

## Working order
1. Make one still of the person and one of the place. Look at them before going on.
2. Make every other still from those with `--ref`, so the face, clothes and room stay the same.
3. Animate between two stills with `--first` and `--last`. Use the last still of one clip as the first of the next.
4. Look at frames of every clip. Discard warped hands, faces and objects. Complex movement often needs a retry; the video limit is about 2 requests a minute.

## Rules
- Upload nothing private: no client data, and no photo of a real person without their consent.
- People must be fictional. Never present them as real customers, staff or results.
- Outputs go in the scratchpad, not in this public repository.
