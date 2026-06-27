import { NextRequest, NextResponse } from "next/server";
import { getSnapshot } from "@/lib/store";
import { sendPayout } from "@/lib/connectors/paypal";

// POST /api/payouts — initiate a manager payout (PayPal/CashApp).
// Body: { managerName, amount, method, period, propertyId?, note? }
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.amount !== "number" || !body.managerName) {
    return NextResponse.json(
      { error: "managerName and numeric amount are required" },
      { status: 400 },
    );
  }

  const snapshot = await getSnapshot();
  const payout = await sendPayout({
    propertyId: body.propertyId,
    managerName: body.managerName,
    amount: body.amount,
    currency: body.currency ?? "USD",
    method: body.method === "cashapp" ? "cashapp" : "paypal",
    period: body.period ?? snapshot.period,
    note: body.note,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json(payout);
}
