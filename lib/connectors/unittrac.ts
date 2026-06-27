import type { Connector, FetchContext } from "./types";
import { env } from "./types";
import { seedRecordsForSource } from "../seed";
import type { MetricRecord } from "../types";

// ---------------------------------------------------------------------------
// Unit Trac — revenue + occupancy + expenses per self-storage facility
// (Benton, Ocoee, Calhoun, Scranton, Amity, and Frostproof's non-revenue
// figures).
//
// Unit Trac exposes a facility/tenant API to integration partners. Per-facility
// revenue typically comes from a billing/payments report; economic occupancy
// from unit inventory (occupied rentable sqft / total rentable sqft).
//
// To go live: set UNITTRAC_API_KEY and implement `fetchLive()`.
// ---------------------------------------------------------------------------

export const unittracConnector: Connector = {
  id: "unittrac",
  label: "Unit Trac (storage)",

  isConfigured() {
    return Boolean(env("UNITTRAC_API_KEY"));
  },

  async fetchMetrics(ctx: FetchContext): Promise<MetricRecord[]> {
    if (this.isConfigured()) {
      return fetchLive(ctx);
    }
    return seedRecordsForSource("unittrac");
  },
};

async function fetchLive(ctx: FetchContext): Promise<MetricRecord[]> {
  // TODO: for each facility in propertiesForSource("unittrac"):
  //   - revenue:    sum of payments/charges for the period
  //   - occupancy:  occupied rentable sqft / total rentable sqft
  //   - expenses:   operating expenses report
  //   - pricePerSqFt: revenue / rentable sqft
  void ctx;
  throw new Error(
    "Unit Trac live fetch not implemented yet. Set UNITTRAC_API_KEY and implement fetchLive().",
  );
}
