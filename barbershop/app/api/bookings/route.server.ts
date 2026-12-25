import { NextRequest, NextResponse } from "next/server";
import { create } from "@/lib/bookings";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  if (body.website) return NextResponse.json({ code: "OK" }); // hidden field: only bots fill it in
  const r = create(body);
  if (r.ok) return NextResponse.json({ code: r.code }, { status: 201 });
  return NextResponse.json({ error: r.error, message: r.message }, { status: r.error === "invalid" ? 400 : 409 });
}
