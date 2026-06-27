import type { MetricRecord, PortfolioSnapshot, Property } from "./types";
import { PROPERTIES, PROPERTIES_BY_ID } from "./properties";

// ---------------------------------------------------------------------------
// Metrics — derived calculations and portfolio roll-ups.
//
// The connectors deliver raw inputs (revenue, expenses, debt service,
// occupancy). Everything the dashboard *shows* that isn't a raw input is
// computed here, in one place, so the math is consistent everywhere.
// ---------------------------------------------------------------------------

/** Cash flow = revenue - expenses - debt service. Falls back to an explicit
 *  value when only the bottom line is known (historical columns). */
export function cashFlow(r: MetricRecord): number | undefined {
  if (typeof r.cashFlow === "number") return r.cashFlow;
  if (r.revenue === undefined) return undefined;
  return r.revenue - (r.expenses ?? 0) - (r.debtService ?? 0);
}

/** Expense ratio = expenses / revenue (0..1). */
export function expenseRatio(r: MetricRecord): number | undefined {
  if (!r.revenue || r.expenses === undefined) return undefined;
  return r.expenses / r.revenue;
}

/** Expenses + debt service combined (the spreadsheet's "Expenses + Debt"). */
export function expensesPlusDebt(r: MetricRecord): number | undefined {
  if (r.expenses === undefined && r.debtService === undefined) return undefined;
  return (r.expenses ?? 0) + (r.debtService ?? 0);
}

export interface PropertyView {
  property: Property;
  current?: MetricRecord;
  /** Prior-period cash flows, most-recent first: { period, cashFlow }. */
  history: { period: string; cashFlow: number }[];
  // Derived current-period figures (undefined if no current record).
  cashFlow?: number;
  expenseRatio?: number;
  expensesPlusDebt?: number;
}

/** Assemble a per-property view (current record + derived figures + history). */
export function propertyView(
  snapshot: PortfolioSnapshot,
  propertyId: string,
): PropertyView {
  const property = PROPERTIES_BY_ID[propertyId];
  const records = snapshot.records.filter((r) => r.propertyId === propertyId);
  const current = records.find((r) => r.period === snapshot.period);

  const history = records
    .filter((r) => r.period !== snapshot.period && cashFlow(r) !== undefined)
    .map((r) => ({ period: r.period, cashFlow: cashFlow(r)! }))
    .sort((a, b) => b.period.localeCompare(a.period));

  return {
    property,
    current,
    history,
    cashFlow: current ? cashFlow(current) : undefined,
    expenseRatio: current ? expenseRatio(current) : undefined,
    expensesPlusDebt: current ? expensesPlusDebt(current) : undefined,
  };
}

export function allPropertyViews(snapshot: PortfolioSnapshot): PropertyView[] {
  return PROPERTIES.map((p) => propertyView(snapshot, p.id));
}

export interface PortfolioTotals {
  revenue: number;
  expenses: number;
  debtService: number;
  cashFlow: number;
  propertyCount: number;
  positiveCount: number;
  negativeCount: number;
  /** Blended occupancy, averaged across properties that report it. */
  avgOccupancy?: number;
}

/** Roll up the current period across every property. */
export function portfolioTotals(
  snapshot: PortfolioSnapshot,
  filter?: (p: Property) => boolean,
): PortfolioTotals {
  const views = allPropertyViews(snapshot).filter(
    (v) => v.current && (!filter || filter(v.property)),
  );

  let revenue = 0;
  let expenses = 0;
  let debtService = 0;
  let cf = 0;
  let positive = 0;
  let negative = 0;
  const occupancies: number[] = [];

  for (const v of views) {
    const r = v.current!;
    revenue += r.revenue ?? 0;
    expenses += r.expenses ?? 0;
    debtService += r.debtService ?? 0;
    const c = v.cashFlow ?? 0;
    cf += c;
    if (c >= 0) positive += 1;
    else negative += 1;
    if (r.occupancy !== undefined) occupancies.push(r.occupancy);
  }

  return {
    revenue,
    expenses,
    debtService,
    cashFlow: cf,
    propertyCount: views.length,
    positiveCount: positive,
    negativeCount: negative,
    avgOccupancy: occupancies.length
      ? occupancies.reduce((a, b) => a + b, 0) / occupancies.length
      : undefined,
  };
}

// --- Formatting helpers (shared by the UI) --------------------------------

export function formatUSD(n: number | undefined, opts?: { cents?: boolean }): string {
  if (n === undefined) return "—";
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: opts?.cents ? 2 : 0,
    maximumFractionDigits: opts?.cents ? 2 : 0,
  });
}

export function formatPct(fraction: number | undefined): string {
  if (fraction === undefined) return "—";
  return `${Math.round(fraction * 100)}%`;
}
