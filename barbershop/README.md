# Mässing, a barbershop website

One-page booking site: Next.js 14, TypeScript, Tailwind CSS, GSAP for scroll scenes, three.js for one 3D razor, SQLite for bookings. It is separate from the ClipMaster store in the parent folder and shares nothing with it.

## Run it
```
npm install
npm run dev        # http://localhost:3100
npm run typecheck
npm run build && npm start
npm run preview    # static copy in ./preview, booking is a demonstration there
```

## Before a real shop uses it
1. Edit `config/site.ts`: name, services, prices, hours, holidays, number of chairs, address, phone, social links.
2. Set `SAMPLE = false`. This removes the sample notice, lets search engines index the site and publishes LocalBusiness data (needs address and phone).
3. The name is also set in `components/Wordmark.tsx`, `app/icon.svg`, the page copy in `app/page.tsx` and the razor engraving in `components/razorScene.ts`.
4. Replace the photographs with the shop's own. Stock models must not be presented as customers.
5. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` and `BOOKINGS_PASSWORD`.
6. Host it where files persist (Railway with a volume, for example) and point `DATA_DIR` at that disk.

## Bookings
- The shop sees and cancels visits at `/bookings` (any user name, password from `BOOKINGS_PASSWORD`).
- A time is checked and reserved in one database transaction, so a chair cannot be booked twice.
- No SMS or email is sent. Customers get a code on screen.
- Old bookings are not deleted automatically. Decide how long to keep names and phone numbers.

## Design
- **Idea:** *mässing* is Swedish for brass, which looks better with use. A haircut should grow out the same way.
- **Colour:** soot `#0E0C0A`, char `#171411`, brass `#BE9152`, light brass `#E3C48C`, bone `#EDE5D8`, ash `#AFA392`.
- **Type:** Federo for display, Familjen Grotesk for text.
- **Mark:** the dots of the Ä are the two brass pins of a razor. The same pin sits on every button.
- **Photographs:** one grade for all, in `scripts/grade-images.py`.

## Photographs
From Unsplash, used under the Unsplash License. Originals: `https://images.unsplash.com/photo-<id>`, with the ids listed in `scripts/grade-images.py`.
