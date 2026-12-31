# Working in this repository

Next.js 14 digital store for ClipMaster (Arabic and English, SQLite, Stripe), plus the owner's skills for video, Instagram and marketing. Setup is in README.md, deployment in DEPLOY.md.

## Working with the owner
- Answer in the language of their message. Their Arabic is Levantine; keep replies short, they usually read on a phone.
- Make reasonable choices yourself. Stop to ask only before spending money or credits, publishing, sending messages, or deleting something.
- Meta Ads: read and propose only. Never change ads, targeting, forms or budget.

## Videos, captions and marketing
- Read docs/BRAND.md first.
- Before starting a video, check that the input files arrived, and check ElevenLabs credits and key permissions. Report any blocker at the start, not halfway.
- Finish every video or caption with the `verify-reel` skill.
- Send the caption to publish on its own, separate from cover text, pinned comment and advice.

## Websites
- When the owner writes "إنشاء مواقع" (or asks for any website), load the `إنشاء-مواقع` skill first. It names every other skill to load.

## Skills and git
- Writing `ads` runs every skill listed in `.claude/skills/ads/my-skills.md`. When the owner asks to install a skill in ads, install it and add its line there.
- New sessions start from the default branch, so a new skill is only reusable once merged there. When you add one, offer the merge.
- This repository is public. Never commit client data, leads, CVs, phone numbers, private emails or keys.

## Checks
- Code changes: `npx tsc --noEmit` and `npm run build`.
