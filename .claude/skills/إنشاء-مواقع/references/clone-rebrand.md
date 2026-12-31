# A site like that one, for another brand

For "استنسخ موقع", "موقع زي هاد", "نفس الموقع بس لبراند ثاني". Needs two things: the reference link and the new brand. Ask once for whichever is missing.

## What may be carried over

| Take | Never take |
|---|---|
| Section order, layout idea, spacing rhythm, kind of motion, how the menu behaves | Logo, name, texts, photos, videos, drawn icons, source code, paid fonts, reviews, prices |

The result must not pass for the original or confuse its customers. If the owner says the reference site is their own or their client's, everything may be reused. Downloaded files are for looking only: they stay out of the finished site and out of git. If asked for an exact copy of someone else's site, or for its login or payment page, say in one line why not and offer this instead.

## Steps

Work in `.website-previews/<brand>/` (ignored by git); keep captures in its `reference/`.

1. **Look.** `node skills/web-clone/scripts/recon-site.mjs --url <link> --out <dir>/reference --label original`: screenshots at three widths and the libraries used. Then scroll it yourself with `playwright-cli` and note what moves and why. Do not run `interaction-probe.mjs` on a site with live forms, bookings or a basket: it clicks buttons.
2. **Measure.** From inside `<dir>/reference`: `npx -y dembrandt@0.50.0 <link> --design-md --save-output --no-headed-fallback` (add `--no-sandbox` in the cloud). Gives colours, type, spacing and motion as `DESIGN.md`. Never pass `--key`, `--stealth` or logins. If the site blocks it, use the screenshots.
3. **Decide.** Read the method in `skills/clone-website/SKILL.md`, and `skills/web-clone/references/` for WebGL or complex motion. Write a short table: each section of the reference, what it does for the visitor, what the new brand has there instead. Drop sections the brand has no real content for.
4. **Rebrand.** New colours, fonts, logo, texts and pictures from the brand's own material, as in SKILL.md. Change at least the opening and one other section so the site has its own idea.
5. **Build and check** as SKILL.md says. Those two skills aim at matching the original exactly: here, match quality and rhythm, not pixels.
6. **Leftovers.** Search the finished files for the old brand's name, domain, phone, tracking codes and asset addresses. `node skills/web-clone/scripts/audit-clone.mjs --project <dir> --brand "<old name>" --out <dir>/reference/audit.md` helps. Nothing may remain.

Tell the owner what came from the reference and what is new.
