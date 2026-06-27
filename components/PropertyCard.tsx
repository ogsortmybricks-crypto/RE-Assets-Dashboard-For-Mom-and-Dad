import type { PropertyView } from "@/lib/metrics";
import { formatUSD, formatPct } from "@/lib/metrics";
import { Sparkline } from "./Sparkline";

// One card per property: the headline cash flow, the metrics that matter for
// its asset type, and a cash-flow history sparkline.

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-sm font-medium tabular-nums text-slate-800">{value}</dd>
    </div>
  );
}

export function PropertyCard({ view }: { view: PropertyView }) {
  const { property, current, cashFlow, expenseRatio, expensesPlusDebt, history } =
    view;
  const isStr = property.assetType === "str";
  const positive = (cashFlow ?? 0) >= 0;

  // History sparkline: current cash flow first, then priors (oldest -> newest L-to-R).
  const series = [
    ...history.map((h) => h.cashFlow).reverse(),
    ...(cashFlow !== undefined ? [cashFlow] : []),
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{property.name}</h3>
          <p className="text-xs text-slate-500">
            {isStr ? "Short-term rental" : "Self-storage"}
            {property.squareFeet
              ? ` · ${property.squareFeet.toLocaleString()} sq.ft.`
              : ""}
          </p>
        </div>
        <div className="text-right">
          <div
            className={`text-xl font-semibold tabular-nums ${
              positive ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {formatUSD(cashFlow)}
          </div>
          <div className="text-xs text-slate-400">cash flow / mo</div>
        </div>
      </div>

      {current ? (
        <dl className="mt-4 grid grid-cols-3 gap-3">
          <Metric label="Revenue" value={formatUSD(current.revenue)} />
          <Metric
            label={isStr ? "Occupancy" : "Econ. occupancy"}
            value={formatPct(current.occupancy)}
          />
          <Metric label="Expense ratio" value={formatPct(expenseRatio)} />

          {isStr ? (
            <>
              <Metric label="ADR" value={formatUSD(current.averageDailyRate)} />
              <Metric
                label="Lead time"
                value={
                  current.bookingLeadTimeDays !== undefined
                    ? `${current.bookingLeadTimeDays} days`
                    : "—"
                }
              />
            </>
          ) : (
            <Metric
              label="Price / sq.ft."
              value={
                current.pricePerSqFt !== undefined
                  ? formatUSD(current.pricePerSqFt, { cents: true })
                  : "—"
              }
            />
          )}

          <Metric label="Debt service" value={formatUSD(current.debtService)} />
          <Metric label="Expenses + debt" value={formatUSD(expensesPlusDebt)} />
        </dl>
      ) : (
        <p className="mt-4 text-sm text-slate-400">No current-period data.</p>
      )}

      <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
        <div className="text-xs text-slate-500">
          Cash flow trend
          {history.length > 0 && (
            <span className="ml-1 text-slate-400">
              (vs {history.map((h) => formatUSD(h.cashFlow)).join(", ")})
            </span>
          )}
        </div>
        <Sparkline values={series} />
      </div>
    </div>
  );
}
