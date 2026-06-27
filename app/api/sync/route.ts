import { NextRequest, NextResponse } from "next/server";
import { sync } from "@/lib/store";
import { CURRENT_PERIOD } from "@/lib/seed";

// POST /api/sync — pull fresh data from every connector and persist it.
// Body (optional): { "period": "2026-01" }
export async function POST(req: NextRequest) {
  let period = CURRENT_PERIOD;
  try {
    const body = await req.json();
    if (body && typeof body.period === "string") period = body.period;
  } catch {
    // no body / invalid JSON -> use default period
  }

  const snapshot = await sync(period);
  return NextResponse.json(snapshot);
}
