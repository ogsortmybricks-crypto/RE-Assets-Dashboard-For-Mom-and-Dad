import type {
  MetricRecord,
  Payout,
  PortfolioSnapshot,
  SourceStatus,
} from "../types";
import type { Connector, FetchContext } from "./types";
import { guestyConnector } from "./guesty";
import { storedgeConnector } from "./storedge";
import { unittracConnector } from "./unittrac";
import { paypalConnector } from "./paypal";

// ---------------------------------------------------------------------------
// Sync orchestrator — pulls from every connector and assembles a snapshot.
//
// This is the one place that knows about all sources. It:
//   1. asks each connector for its metric records (live if configured, else seed)
//   2. merges records that share a property+period (Frostproof: Store Edge
//      revenue + Unit Trac occupancy/expenses become one row)
//   3. collects manager payouts from payment connectors
//   4. reports per-source status so the UI can show what's live vs. seed
// ---------------------------------------------------------------------------

export const CONNECTORS: Connector[] = [
  guestyConnector,
  storedgeConnector,
  unittracConnector,
  paypalConnector,
];

export async function runSync(period: string): Promise<PortfolioSnapshot> {
  const ctx: FetchContext = { period };
  const allRecords: MetricRecord[] = [];
  const allPayouts: Payout[] = [];
  const sources: SourceStatus[] = [];

  for (const connector of CONNECTORS) {
    const live = connector.isConfigured();
    try {
      const records = await connector.fetchMetrics(ctx);
      const payouts = connector.fetchPayouts
        ? await connector.fetchPayouts(ctx)
        : [];

      allRecords.push(...stamp(records));
      allPayouts.push(...payouts);

      sources.push({
        source: connector.id,
        label: connector.label,
        mode: live ? "live" : "seed",
        recordCount: records.length + payouts.length,
      });
    } catch (err) {
      sources.push({
        source: connector.id,
        label: connector.label,
        mode: "error",
        recordCount: 0,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return {
    period,
    records: mergeRecords(allRecords),
    payouts: allPayouts,
    sources,
    syncedAt: new Date().toISOString(),
  };
}

/** Tag records with an ingestion timestamp. */
function stamp(records: MetricRecord[]): MetricRecord[] {
  const now = new Date().toISOString();
  return records.map((r) => ({ fetchedAt: now, ...r }));
}

/**
 * Merge records that describe the same property + period from different
 * sources into a single row. Later, non-undefined fields win (so Store Edge's
 * revenue and Unit Trac's occupancy combine cleanly for Frostproof).
 */
function mergeRecords(records: MetricRecord[]): MetricRecord[] {
  const byKey = new Map<string, MetricRecord>();
  for (const rec of records) {
    const key = `${rec.propertyId}::${rec.period}`;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...rec });
      continue;
    }
    byKey.set(key, mergeTwo(existing, rec));
  }
  return [...byKey.values()];
}

function mergeTwo(a: MetricRecord, b: MetricRecord): MetricRecord {
  const out: MetricRecord = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v !== undefined && v !== null) {
      (out as unknown as Record<string, unknown>)[k] = v;
    }
  }
  return out;
}
