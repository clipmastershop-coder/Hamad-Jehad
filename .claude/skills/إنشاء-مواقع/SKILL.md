---
name: إنشاء-مواقع
description: The owner's website profile - one phrase loads every website skill and runs the full award-level process, from idea to tested site. Use whenever they write "إنشاء مواقع", "انشاء مواقع", "إنشاء موقع", "تصميم مواقع", "اعملي موقع", "بدي موقع" or "صمم موقع", in any wording, with or without details, or ask to redesign a site or landing page. Not for this repository's own store unless they name it.
---

# إنشاء مواقع

The phrase alone is the full request. Load the skills below and work to a finished, tested site. Do not ask which skills to use or have the owner repeat the brief.

If the business is not named, ask one short question: which business, and its link if it has one. Everything else is your decision.

## 1. Load the skills first

Read `references/brief.md` (the owner's own brief) and `AGENT_SKILLS_MAP.md` (every skill by specialty, with overlaps). Skills marked **here** are in `skills/<name>/SKILL.md` in this folder: open them with Read. The others load with the Skill tool. Do this before writing page code.

| Always | Where | For |
|---|---|---|
| `frontend-design` | here | Leads: an identity made for this business and its audience, before code |
| `hallmark` | here | The floor against machine-made looks, and `scripts/sloplint.mjs` to check for them |
| `humanizer`, `copy-editing` | here | All page text, so it does not read as machine-written |
| `ui-ux-pro-max` | Skill tool | Structure and accessibility rules. Real brand colours win over its palettes |
| `emil-design-eng`, `choreograph` | here | Whether something moves, how, and in what order |
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance` | here | Scroll scenes, split text, cleanup |
| `web-design-guidelines`, `mobile-native`, `improve-animations`, `break-ui` | here | Checks before handover |
| `playwright-cli` | Skill tool | Browser testing |

| When it fits | Where | For |
|---|---|---|
| `walk-in` | here | A physical place: shop, salon, clinic, cafe |
| `cinematic-scroll-websites` | here | Scrolling that plays a film |
| `3d-website-builder`, then `threejs-web` | here | A live 3D object that explains the product |
| `threejs-choose-skills` | here | WebGPU effects, only when WebGL cannot do it |
| `vercel-react-best-practices`, `gsap-react`, `magic-ui` | here | React projects only |
| `website-development-foundation` | Skill tool | React, Next.js, dashboard or SaaS: which stack, which versions, local docs |
| `shadcn`, `antd-component-lookup`, `next-performance` | here | Projects that use those libraries |
| `a11y-debugging`, `debug-optimize-lcp` | here | Accessibility and loading speed, with the `chrome-devtools` MCP server |
| `copywriting`, `cro`, `ads-landing` | Skill tool | The page has to sell or collect leads |
| `seo-audit`, `local-seo`, `keyword-research` | Skill tool | The site should be found in search or on Maps |
| `site-architecture`, `schema` | here | Pages, menus and structured data |
| `motion-sites` | Skill tool | Free designs and components, with their licences |
| `website-preview` | Skill tool | A business the owner wants to win: its fact, notice and publishing rules always apply |

**Never use or install `impeccable` or `design-taste-frontend`**, even where another skill suggests them: the owner banned both. Before installing any skill, read its SKILL.md and scripts, report code, network and secret access, pin a commit, and do not run its scripts until the owner has reviewed the report.

Every website skill is also in this folder, so nothing is missing in another environment. If the Skill tool does not list one, open `skills/<name>/SKILL.md`. `img2threejs` is too large for git: run `scripts/setup-toolkit.sh img2threejs`, then open `ai-design-skills/img2threejs/SKILL.md`.

## 2. What this owner wants

- **A film opens the page**, full screen, with the booking or buying button in front of it. It says what the business does within seconds. It need not be their own footage, but it must belong to their identity and be unlike the usual stock hero.
- **Alive all the way down**: every section has its own moment. One idea carries through the page.
- **Brand colour as an accent.** Never flood sections with gold or yellow; they rejected that as unprofessional.
- **Responsive for real**: compose phone, tablet and desktop separately, with its own vertical film for phones.
- **Looks made by a studio, not by AI**: no emoji as icons (draw them), no card trios, no eyebrow labels, no 01/02/03, no glow.
- The next site must not repeat the previous one's concept or layout.

## 3. Work

1. Collect real facts, logo, colours, photos and prices with their sources. Invent nothing.
2. Write the concept in one sentence, plus palette, type and one motion language. Get going without waiting for approval.
3. Make the film first; the page is built around it. Free tools: Blender (`pip install bpy`, Python 3.13, CPU rendering) for product and logo films, HyperFrames, or licensed free footage. Ask before spending credits.
4. Build section by section and look at screenshots after each. Self-host fonts and libraries.
5. Honour `prefers-reduced-motion`, pause off-screen video, keep the text in the HTML.

## 4. Check before handing over

- Every section at 320, 390, 768, 1024, 1440 and 1920 wide, phone landscape too. No sideways scroll, console errors or covered text.
- Every button and link, the menu, keyboard focus, scrolling back up, resizing.
- `improve-animations`, the `review` part, then fix what it finds. Close with `web-design-guidelines`, fix its findings, and say what was and was not verified.
- For a project with a build: its lint, types and build.

Send a phone tour video first, then the site. Reply short, in their language: what it looks like, what is real and what is stock, what still needs them. Never publish or message anyone without being asked.
