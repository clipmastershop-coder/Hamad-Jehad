# Designing the preview

The owner decides in the first second whether this looks like *their* business, done by a professional. Three rounds of client feedback shaped this guide: a generic page with drawings was rejected, and so was a spectacular one with a curtain intro, pinned scrolling and a scroll-driven quote. What was accepted was built from the logo, easy to use, complete, and calm to scroll.

## 1. Collect the identity before writing any code

- Logo and photos: the business's own Instagram, Facebook, Google and booking page. Look at every image, not at file names.
- `identity.py palette <logo> <shopfront photo>` lists the main and vivid colours. `identity.py cutout <logo> --out site/img/logo.webp` removes a flat background and enlarges.
- Write down, in the brief: ground colour, support colour, one accent for buttons, the shape or object that belongs to this business (barber pole, awning stripe, tile, stitching, neon tube, paper bag), and how the lettering looks (condensed, slab, script, rounded).
- No logo? Take the colours from the shopfront or interior and set the name in a fitting typeface. Do not invent a logo.

Say the idea in one sentence before building: "Black and silver from the logo, the turning pole as the divider, spurred lettering." If that sentence would fit any other business in the trade, look again.

## 2. Type

Compare six or more candidates with the real words of the page, beside the logo:

```
node SKILL_DIR/scripts/fonts.mjs compare "Klippning Skägg" "Grenze:700" "Bevan" … --logo logo.png --bg "#1B1311" --ink "#ddd" --out sheet.png
node SKILL_DIR/scripts/fonts.mjs get "Grenze:700" display <site>/fonts        # prints the @font-face line
```

One display face taken from the lettering of the logo, one quiet readable face for text. Check that both have the language's letters (å ä ö ß, or `--subset arabic,latin` for Arabic). Read the business name in the chosen face at header size: decorative faces, Arabic ones above all, can make one letter look like another. Capitals with å/ä/ö over several lines need line-height 1 or more. Arabic never gets letter-spacing or capitals, and needs line-height about 1.25 in headings.

## 3. Photos

Order of preference: the business's own work and rooms; then real, free photos; never drawings or generated people in place of photos.

```
python3 SKILL_DIR/scripts/photos.py search "florist" --out <dir>     # look at sheet.jpg, then choose
python3 SKILL_DIR/scripts/photos.py get <slug> <site>/img/hero.webp --width 1800 --ratio 4:5 --focus 0.6,0.3
```

- The hero photo is the most important choice on the page: one clear subject, close, sharp, with light that suits the palette. Try two or three in place.
- Photos in one page must share light and colour. Leave out any that does not.
- Stock photos set the mood. They never stand under "our work", "our shop" or "our team"; those use the business's own photos or are left out. State in the footer which photos are which.
- Own photos often show customers. Showing the file to the owner is fine; ask before putting them on a public link.

## 4. Build on the base

Copy `assets/base.css` and `assets/app.js` into the site. They hold the behaviour that must not be rebuilt every time: sticky header, phone menu, booking bar, gallery zoom, soft entrance, reduced motion, right-to-left. They contain no look. Write `style.css` for this business: colours as variables, type, hero, and at least two sections with their own layout. Do not reuse the previous client's composition.

```html
<link rel="stylesheet" href="/base.css"><link rel="stylesheet" href="/style.css">
<p class="notice" role="note">…unofficial…</p>
<header class="site-head"><a class="brand" href="#top">Name</a><nav>…</nav><a class="btn main">Book</a>
  <details class="menu"><summary aria-label="Menu"><span></span><span></span></summary><nav>…</nav></details></header>
<main>… <h1>…</h1> <div class="actions" id="cta">…</div> … <div class="shots"><button type="button"><img …></button>…</div></main>
<div class="bar">…</div><dialog class="zoom"><button type="button">Close</button></dialog>
<script src="/app.js"></script>
```

**First screen.** Name or logo, what it is and where, one main button, one second way (call), one strong photo. All of it visible without scrolling on a phone and on a laptop. Pick the composition that suits the material:
- split: text on a flat brand colour, photo to the other edge, the brand's object between them
- full photo with text on its calm side (only when the photo has one; check contrast at every size)
- large name or logo across the top, wide photo below cutting into it
- a tall photo off-centre, with the facts set around it

**Sections every local business needs**, in the order its customers ask: key facts (address, hours, phone, rating) · services with real prices · why them, in their own words · their work · real reviews with name, date and source · hours, contact, map and directions · footer. Add booking or a loyalty card when they have one, and holiday closing as `data-until`. Leave out a section that has no verified content; mark hours from a directory as "to be confirmed". Embed the map with `https://www.google.com/maps?q=NAME+ADDRESS&output=embed`, lazy.

**Rhythm.** Change ground colour between bands: dark, light, full-colour. Vary the layouts: a list, a split, a grid, a statement. Prices are a clean list with aligned figures, not cards. Give one section real presence: the thing this business is proud of.

**Motion.** One small moving element that belongs to the brand, soft entrances with `data-soft`, gentle hover. Scrolling stays normal: no pinned or sideways sections, no intro that delays the page, nothing hidden until a script runs. More only if the user asks, and never at the cost of scrolling.

**Words.** Short, in the business's language, checked against the brief. The button says the action. Marketing claims they never made stay out.

What makes a page look machine-made: three equal cards with icons, everything centred, a small label above every heading, 01/02/03, gradients as decoration, a coloured word in the headline, rounded boxes around everything, emoji, thin grey text, slogans.

## 5. Judge it before the user does

After the check script passes, open `sizes.png`, `full-360.png` and `full-1280.png`, and answer honestly:

The script cannot see letters that touch, a name that reads wrong, a cropped face or an empty corner. Look for those first, zoomed in on the heading and the header.

1. Cover the name: is it still clearly this business?
2. Is the first screen balanced at every size: no hole, no cropped face, no button below the edge?
3. Can a customer find price, hours, address and booking in five seconds?
4. Is any section weaker than the first screen? Redo it.
5. Beside the last preview made with this skill, is it a different design?

If any answer is no, fix it before sending. When the user calls a design bad, do not adjust details: ask what they like only if nothing points to it, go back to step 1, and change the idea. Keep the earlier version in a `v1/` folder.
