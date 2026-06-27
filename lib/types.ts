// ---------------------------------------------------------------------------
// Domain types — the normalized schema every data source is mapped into.
//
// The whole point of the pipeline: Guesty, Store Edge, Unit Trac and PayPal all
// speak different languages. Each connector translates its raw API response into
// the `MetricRecord` shape below. The dashboard only ever reads `MetricRecord`s,
// so the UI never has to know or care where a number came from.
// ---------------------------------------------------------------------------

/** What kind of asset a property is. Drives which metrics are relevant. */
export type AssetType = "str" | "storage";

/** The external systems we pull data from. */
export type SourceId = "guesty" | "storedge" | "unittrac" | "paypal" | "manual";

/** A reporting period, e.g. "2026-01" (January 2026) or a year "2025". */
export type Period = string;

/**
 * A single normalized snapshot of one property's performance for one period.
 * Every connector returns these. Missing fields are simply omitted (undefined).
 */
export interface MetricRecord {
  propertyId: string;
  period: Period; // "YYYY-MM" for a month, "YYYY" for a full-year roll-up
  source: SourceId;

  // Money (USD). Stored as plain numbers, formatted for display in the UI.
  revenue?: number;
  expenses?: number;
  debtService?: number;

  /**
   * Explicit cash flow. Normally cash flow is *derived*
   * (revenue - expenses - debtService), but historical comparison columns in
   * the spreadsheet give only the bottom line. When set, this wins over the
   * derived value. See metrics.ts#cashFlow.
   */
  cashFlow?: number;

  // Occupancy as a fraction 0..1 (e.g. 0.63 = 63%).
  occupancy?: number;

  // STR-specific.
  averageDailyRate?: number;
  bookingLeadTimeDays?: number;

  // Storage-specific.
  pricePerSqFt?: number;

  /** When this record was ingested. ISO string. */
  fetchedAt?: string;
}

/** Static definition of a property in the portfolio. */
export interface Property {
  id: string;
  name: string;
  assetType: AssetType;
  /** Which source(s) feed this property, and the id this property has in each. */
  sources: Partial<Record<SourceId, string>>;
  /** Rentable square footage (storage facilities). */
  squareFeet?: number;
  /** The manager who runs this property day-to-day, paid via PayPal/CashApp. */
  manager?: string;
}

/** A manager payout, sourced from PayPal/CashApp. */
export interface Payout {
  id: string;
  propertyId?: string;
  managerName: string;
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed";
  method: "paypal" | "cashapp";
  period: Period;
  note?: string;
  createdAt: string;
}

/**
 * The full ingested dataset, as persisted by the store and served to the UI.
 */
export interface PortfolioSnapshot {
  /** The "current" reporting period this snapshot is centered on. */
  period: Period;
  /** All metric records, across all properties / periods / sources. */
  records: MetricRecord[];
  /** Manager payouts. */
  payouts: Payout[];
  /** Per-source ingestion status from the last sync. */
  sources: SourceStatus[];
  /** When the last sync completed. ISO string. */
  syncedAt?: string;
}

/** Result of attempting to pull from one source during a sync. */
export interface SourceStatus {
  source: SourceId;
  label: string;
  /** "live" once real API credentials are wired in; "seed" while using
   *  spreadsheet data; "error" if a live fetch failed. */
  mode: "live" | "seed" | "error";
  recordCount: number;
  message?: string;
}
