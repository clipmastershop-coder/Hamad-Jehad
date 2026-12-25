import { timingSafeEqual } from "node:crypto";

/** null when allowed, otherwise the response to send. */
export function ownerOnly(req: Request): Response | null {
  const password = process.env.BOOKINGS_PASSWORD;
  if (!password) return new Response("Not found", { status: 404 });
  const [, b64 = ""] = (req.headers.get("authorization") || "").split(" ");
  const given = Buffer.from(Buffer.from(b64, "base64").toString().split(":").slice(1).join(":"));
  const want = Buffer.from(password);
  if (given.length === want.length && timingSafeEqual(given, want)) return null;
  return new Response("Password needed", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Bookings", charset="UTF-8"' },
  });
}
