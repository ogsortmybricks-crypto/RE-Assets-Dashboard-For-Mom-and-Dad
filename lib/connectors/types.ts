import type { MetricRecord, Payout, SourceId, Period } from "../types";

// ---------------------------------------------------------------------------
// The connector contract.
//
// Every data source implements `Connector`. The sync orchestrator calls
// `fetchMetrics()` (and `fetchPayouts()` for payment sources) on each one and
// merges the results. As long as a connector returns normalized records, the
// rest of the app doesn't change when you swap seed data for a live API.
//
// To go live for a source: set its env credentials, flip `isConfigured()` to
// read them, and implement the real fetch in place of the seed fallback. The
// `mode` reported back to the UI flips from "seed" to "live" automatically.
// ---------------------------------------------------------------------------

export interface FetchContext {
  /** The period the dashboard is asking about, e.g. "2026-01". */
  period: Period;
}

export interface Connector {
  id: SourceId;
  label: string;

  /** True once real API credentials are present in the environment. */
  isConfigured(): boolean;

  /** Pull normalized metric records for this source. */
  fetchMetrics(ctx: FetchContext): Promise<MetricRecord[]>;

  /** Pull manager payouts. Only payment sources implement this. */
  fetchPayouts?(ctx: FetchContext): Promise<Payout[]>;
}

/** Convenience: read an env var, returning undefined if unset/empty. */
export function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : undefined;
}
