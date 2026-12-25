import { findService, site } from "@/config/site";
import { cancel, upcoming } from "@/lib/bookings";
import { ownerOnly } from "@/lib/ownerAuth";
import { clock, longDate } from "@/lib/slots";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The owner's list of upcoming visits: one plain page, made for a phone behind the counter. */
export function GET(req: Request) {
  const denied = ownerOnly(req);
  if (denied) return denied;
  const days = new Map<string, string[]>();
  for (const b of upcoming()) {
    const row = `<li><b>${clock(b.start)}–${clock(b.end)}</b><div><strong>${esc(b.name)}</strong> ${esc(findService(b.service)?.name ?? b.service)}
      <br><a href="tel:${esc(b.phone)}">${esc(b.phone)}</a> <small>${b.code}</small>${b.note ? `<p>${esc(b.note)}</p>` : ""}</div>
      <form method="post" onsubmit="return confirm('Cancel this visit? The time opens up again.')"><button name="cancel" value="${b.code}">Cancel visit</button></form></li>`;
    days.set(b.date, [...(days.get(b.date) ?? []), row]);
  }
  const list = [...days].map(([d, rows]) => `<h2>${longDate(d)}</h2><ul>${rows.join("")}</ul>`).join("");
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Bookings, ${esc(site.name)}</title><style>body{margin:0 auto;max-width:720px;padding:24px 20px 60px;background:#0E0C0A;color:#EDE5D8;font:17px/1.5 system-ui}
h2{font-size:18px;color:#E3C48C;margin:32px 0 6px}ul{list-style:none;margin:0;padding:0}li{display:flex;gap:16px;padding:14px 0;border-top:1px solid #2B2620;flex-wrap:wrap}
li>div{flex:1;min-width:180px}a{color:#E3C48C}small{color:#AFA392}p{margin:4px 0 0;color:#AFA392}button{font:inherit;min-height:44px;padding:0 14px;background:none;border:1px solid #7A5A2E;color:#EDE5D8;border-radius:3px}</style>
<h1>Upcoming visits</h1>${list || "<p>No visits booked yet.</p>"}</html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const denied = ownerOnly(req);
  if (denied) return denied;
  // Browsers resend the password on their own, so only accept forms sent from this site.
  const origin = req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get("host")) return new Response("Forbidden", { status: 403 });
  const code = (await req.formData()).get("cancel");
  if (typeof code === "string") cancel(code);
  return new Response(null, { status: 303, headers: { Location: "/bookings" } });
}
