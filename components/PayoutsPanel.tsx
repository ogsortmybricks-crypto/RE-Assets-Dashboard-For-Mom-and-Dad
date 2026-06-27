"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Payout } from "@/lib/types";

function formatUSD(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

const STATUS_TONE: Record<Payout["status"], string> = {
  pending: "bg-amber-100 text-amber-800",
  completed: "bg-emerald-100 text-emerald-800",
  failed: "bg-rose-100 text-rose-800",
};

export function PayoutsPanel({ payouts }: { payouts: Payout[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function pay(p: Payout) {
    setBusyId(p.id);
    try {
      await fetch("/api/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: p.propertyId,
          managerName: p.managerName,
          amount: p.amount,
          method: p.method,
          period: p.period,
          note: p.note,
        }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  const total = payouts.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="font-semibold text-slate-900">Manager payouts</h2>
        <span className="text-sm text-slate-500">
          {payouts.length} this period · {formatUSD(total)}
        </span>
      </div>

      {payouts.length === 0 ? (
        <p className="px-5 py-6 text-sm text-slate-400">No payouts queued.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {payouts.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-4 px-5 py-3"
            >
              <div>
                <div className="text-sm font-medium text-slate-800">
                  {p.managerName}
                  <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-500">
                    {p.method}
                  </span>
                </div>
                {p.note && <div className="text-xs text-slate-500">{p.note}</div>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold tabular-nums text-slate-800">
                  {formatUSD(p.amount)}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_TONE[p.status]}`}
                >
                  {p.status}
                </span>
                {p.status === "pending" && (
                  <button
                    onClick={() => pay(p)}
                    disabled={busyId === p.id}
                    className="rounded-lg border border-brand px-3 py-1 text-xs font-medium text-brand transition hover:bg-brand hover:text-white disabled:opacity-60"
                  >
                    {busyId === p.id ? "Paying…" : "Pay"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="px-5 py-3 text-xs text-slate-400">
        Payments route through PayPal (or are tracked manually for CashApp).
        Connect PayPal credentials to send for real.
      </p>
    </div>
  );
}
