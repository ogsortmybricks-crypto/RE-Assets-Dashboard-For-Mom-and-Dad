import { NextResponse } from "next/server";
import { getSnapshot } from "@/lib/store";

// GET /api/portfolio — the current synced snapshot (raw normalized data).
export async function GET() {
  const snapshot = await getSnapshot();
  return NextResponse.json(snapshot);
}
