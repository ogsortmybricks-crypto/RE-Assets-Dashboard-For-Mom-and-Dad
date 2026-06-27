import { getSnapshot } from "@/lib/store";
import {
  allPropertyViews,
  portfolioTotals,
  formatUSD,
  formatPct,
} from "@/lib/metrics";
import { KpiCard } from "@/components/KpiCard";
import { PropertyCard } from "@/components/PropertyCard";
import { SourceStatusBar } from "@/components/SourceStatusBar";
import { SyncButton } from "@/components/SyncButton";
import { PayoutsPanel } from "@/components/PayoutsPanel";

// Always render fresh from the store (it's a server-side file read).
export const dynamic = "force-dynamic";

function periodLabel(period: string): string {
  // "2026-01" -> "January 2026"
  const [y, m] = period.split("-");
  if (!m) return period;
  const date = new Date(Number(y), Number(m) - 1, 1);
  return date.toLocaleString("en-US", { month: "long", year: "numeric" });
}

export default async function DashboardPage() {
  const snapshot = await getSnapshot();
  const views = allPropertyViews(snapshot);
  const str = views.filter((v) => v.property.assetType === "str");
  const storage = views.filter((v) => v.property.assetType === "storage");

  const totals = portfolioTotals(snapshot);
  const strTotals = portfolioTotals(snapshot, (p) => p.assetType === "str");
  const storageTotals = portfolioTotals(
    snapshot,
    (p) => p.assetType === "storage",
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Crossover LLC — Asset Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {periodLabel(snapshot.period)} · {totals.propertyCount} properties
          </p>
        </div>
        <SyncButton syncedAt={snapshot.syncedAt} />
      </header>

      <div className="mt-4">
        <SourceStatusBar sources={snapshot.sources} />
      </div>

      {/* Portfolio KPIs */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Net cash flow / mo"
          value={formatUSD(totals.cashFlow)}
          tone={totals.cashFlow >= 0 ? "positive" : "negative"}
          sub={`${totals.positiveCount} positive · ${totals.negativeCount} negative`}
        />
        <KpiCard label="Total revenue / mo" value={formatUSD(totals.revenue)} />
        <KpiCard
          label="Expenses + debt / mo"
          value={formatUSD(totals.expenses + totals.debtService)}
        />
        <KpiCard
          label="Avg occupancy"
          value={formatPct(totals.avgOccupancy)}
        />
      </section>

      {/* Short-term rentals */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Short-term rentals
          </h2>
          <span className="text-sm text-slate-500">
            Net {formatUSD(strTotals.cashFlow)} · via Guesty
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {str.map((v) => (
            <PropertyCard key={v.property.id} view={v} />
          ))}
        </div>
      </section>

      {/* Self-storage */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Self-storage</h2>
          <span className="text-sm text-slate-500">
            Net {formatUSD(storageTotals.cashFlow)} · via Unit Trac / Store Edge
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {storage.map((v) => (
            <PropertyCard key={v.property.id} view={v} />
          ))}
        </div>
      </section>

      {/* Payouts */}
      <section className="mt-10">
        <PayoutsPanel payouts={snapshot.payouts} />
      </section>

      <footer className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-400">
        Data flows through swappable connectors. Sources marked{" "}
        <span className="font-medium text-amber-700">SEED</span> use the
        spreadsheet numbers; add API credentials to flip them{" "}
        <span className="font-medium text-emerald-700">LIVE</span>. See the
        README for setup.
      </footer>
    </main>
  );
}
