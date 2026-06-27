import type { Connector, FetchContext } from "./types";
import { env } from "./types";
import { seedRecordsForSource } from "../seed";
import type { MetricRecord } from "../types";

// ---------------------------------------------------------------------------
// Store Edge (Storable / storEDGE) — revenue for Frostproof ONLY.
//
// storEDGE has a Management/API platform; access is partner-provisioned per
// account. Revenue typically comes from a facility financials / management
// summary report endpoint. Exact base URL + auth are issued with your API
// credentials.
//
// To go live: set STOREDGE_API_KEY (+ STOREDGE_FACILITY_ID for Frostproof) and
// implement `fetchLive()`. Only Frostproof's *revenue* is owned by this source;
// its occupancy/expenses come from Unit Trac.
// ---------------------------------------------------------------------------

export const storedgeConnector: Connector = {
  id: "storedge",
  label: "Store Edge (Frostproof revenue)",

  isConfigured() {
    return Boolean(env("STOREDGE_API_KEY"));
  },

  async fetchMetrics(ctx: FetchContext): Promise<MetricRecord[]> {
    if (this.isConfigured()) {
      return fetchLive(ctx);
    }
    return seedRecordsForSource("storedge");
  },
};

async function fetchLive(ctx: FetchContext): Promise<MetricRecord[]> {
  // TODO: call the storEDGE financials report for the facility + period,
  // extract gross/net revenue, and merge it onto the Frostproof record. The
  // non-revenue fields (occupancy, expenses, pricePerSqFt) are filled by the
  // Unit Trac connector and merged downstream in the sync orchestrator.
  void ctx;
  throw new Error(
    "Store Edge live fetch not implemented yet. Set STOREDGE_API_KEY and implement fetchLive().",
  );
}
