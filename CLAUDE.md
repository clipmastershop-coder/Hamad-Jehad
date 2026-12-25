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

## Use skills automatically
The owner describes what they want in plain words and never needs to name a skill. Pick the matching ones, load them before starting, and chain them without asking which to use. Say in one short line which you used. Asking first still applies to spending, publishing, sending and deleting.

| They want | Use, in this order |
|---|---|
| Campaign review, bad or expensive results | `meta-ads-analyzer`, then `ad-lead-quality-analyzer` if lead outcomes are known, then `meta-playbook` for the decision |
| New ads | `customer-research` if the buyer is unclear, `offers` if the offer is weak, `ad-creative`, then always `meta-ad-policy-checker` |
| Competitors' ads | `اعلان` |
| Sales page or website text | `copywriting`; page not selling: `cro` |
| Reel idea or script | `ig-viral` for what works now, `ig-reel`, then `ig-human` |
| Edit their talking video | `cut-mistakes-ar`, `hamad-1` (or `neon-words` if asked), `real-sfx`, `reel-cover`, `ig-caption`, `verify-reel` |
| Simple cut, resize, join, sound fix | `ffmpeg-skill` |
| Video without footage | `hyperframes`; set to a song: `motion-reel`; livelier motion: `effectcraft` |
| Complete website or landing page | show one still first; then `ui-ux-pro-max`, `motionsites-web-builder`, and `impeccable` or `design-taste-frontend` if present |
| Website design, colours, fonts, or a site that looks AI-made | `impeccable` or `design-taste-frontend` if present, with `ui-ux-pro-max` |
| 3D website | `web-3d` |
| Site not found on Google, or in ChatGPT | `seo-check`, then `schema`; for ChatGPT `ai-seo`; many city or service pages: `programmatic-seo` |
| Website or blog topics | `content-strategy` |
| Research a competitor's site, prices, offers | `crawl-site`, then `competitor-profiling` |
| Why customers hesitate, free gift for leads, testing two versions | `marketing-psychology`, `lead-magnets`, `ab-testing` |
| Visitor tracking, which channel sells | `analytics`, `attribution` |
| Cinematic website that moves with scrolling | `ui-ux-pro-max`, then `scroll-craft` with `scroll-film`, `gsap-scrolltrigger`, `alpha-cutout`; video of the site: `frame-capture` |
| Copy the style of a video they sent | `reverse-any-video` |
| Caption, carousel, stories, week plan, profile, results | `ig-caption`, `ig-carousel`, `ig-story`, `ig-plan`, `ig-profile`, `ig-audit` |
| Comments and messages | `ig-reply`, `ig-comment`, `ig-dm` (drafts only) |
| Long video into short ones | `ig-repurpose` |
| LinkedIn | `linkedin-skills` |
| Find salons or prospects, preview site for one | `google-maps-scraper`, `website-preview` |

## Skills and git
- New sessions start from the default branch, so a new skill is only reusable once merged there. When you add one, offer the merge.
- This repository is public. Never commit client data, leads, CVs, phone numbers, private emails or keys.

## Checks
- Code changes: `npx tsc --noEmit` and `npm run build`.
