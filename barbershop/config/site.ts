/**
 * Everything a shop owner changes lives in this file.
 *
 * SAMPLE = true: name, prices and hours are demonstration values. The site says
 * so in the footer, asks search engines not to index it, and publishes no
 * LocalBusiness data. Set it to false once the real details are filled in.
 */
export const SAMPLE = true;

export const site = {
  name: "Mässing",
  category: "Barbershop",
  title: "Mässing Barbershop | Haircuts, beards and straight-razor shaves",
  description:
    "Men's haircuts, beard grooming and hot towel shaves. See every price and book your chair online in under a minute.",
  timeZone: "Europe/Stockholm",
  currency: "SEK",
  // Leave as null until confirmed. The site shows "To be confirmed".
  address: null as null | { street: string; postalCode: string; city: string; country: string; mapUrl: string },
  phone: null as null | { display: string; e164: string },
  email: null as null | string,
  social: [
    { label: "Instagram", url: null },
    { label: "TikTok", url: null },
  ] as { label: string; url: string | null }[],
};

/** Opening hours by weekday (0 = Sunday), minutes from midnight. null = closed. */
export const hours: Record<number, [number, number] | null> = {
  0: null,
  1: null,
  2: [600, 1140],
  3: [600, 1140],
  4: [600, 1140],
  5: [600, 1140],
  6: [600, 960],
};

/** Closed every year on these dates, as month-day. */
export const holidays = ["01-01", "05-01", "06-06", "12-24", "12-25", "12-26", "12-31"];

export const booking = {
  chairs: 1, // how many customers can be served at the same time
  slotEvery: 30, // minutes between possible start times
  daysAhead: 21,
  noticeMinutes: 60, // earliest booking from now
  maxOpenPerPhone: 3,
};

export type Service = { id: string; name: string; note: string; minutes: number; price: number; saves?: number };
export type Group = { id: string; name: string; services: Service[] };

export const groups: Group[] = [
  {
    id: "haircuts",
    name: "Haircuts",
    services: [
      { id: "cut", name: "The cut", note: "Scissors and clippers, washed and finished", minutes: 45, price: 495 },
      { id: "fade", name: "Skin fade", note: "Taken to skin, blended by hand", minutes: 60, price: 545 },
      { id: "clipper", name: "Clipper cut", note: "One or two lengths, clean neckline", minutes: 30, price: 325 },
    ],
  },
  {
    id: "beard",
    name: "Beard grooming",
    services: [
      { id: "beard", name: "Beard shape", note: "Length, cheek line and neck, with oil", minutes: 30, price: 345 },
      { id: "shave", name: "Hot towel shave", note: "Towels, lather and a straight razor", minutes: 45, price: 445 },
    ],
  },
  {
    id: "styling",
    name: "Hair styling",
    services: [
      { id: "style", name: "Wash and style", note: "Washed, dried and set for the day", minutes: 30, price: 295 },
      { id: "event", name: "Event styling", note: "A firm set for weddings and photographs", minutes: 45, price: 395 },
    ],
  },
  {
    id: "packages",
    name: "Premium packages",
    services: [
      {
        id: "cut-beard",
        name: "Cut and beard",
        note: "The cut and a beard shape in one visit",
        minutes: 75,
        price: 795,
        saves: 45,
      },
      {
        id: "full",
        name: "The full chair",
        note: "The cut, a hot towel shave, and a wash and style to finish",
        minutes: 120,
        price: 1095,
        saves: 140,
      },
    ],
  },
];

export const services = groups.flatMap((g) => g.services);
export const findService = (id: unknown) => services.find((s) => s.id === id);
export const price = (n: number) => `${n.toLocaleString("en-GB").replace(",", " ")} kr`;
