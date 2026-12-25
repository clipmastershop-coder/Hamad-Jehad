import { NextRequest, NextResponse } from "next/server";
import { findService } from "@/config/site";
import { availability } from "@/lib/bookings";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const service = findService(req.nextUrl.searchParams.get("service"));
  if (!service) return NextResponse.json({ message: "Unknown service" }, { status: 400 });
  return NextResponse.json(availability(service.minutes), { headers: { "Cache-Control": "no-store" } });
}
