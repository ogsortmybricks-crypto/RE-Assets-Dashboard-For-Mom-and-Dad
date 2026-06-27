import type { Connector, FetchContext } from "./types";
import { env } from "./types";
import { seedRecordsForSource } from "../seed";
import { propertiesForSource } from "../properties";
import type { MetricRecord } from "../types";

// ---------------------------------------------------------------------------
// Guesty — short-term rentals (Burnside, Osprey).
//
// Guesty Open API: https://open-api-docs.guesty.com/
//   Auth:     OAuth2 client-credentials -> POST https://open-api.guesty.com/oauth2/token
//   Listings: GET  /v1/listings
//   Revenue / occupancy come from the Analytics / reservations endpoints, e.g.
//   GET /v1/reservations?listingId=...&checkIn>=...  (sum nightly revenue),
//   and occupancy from the listing calendar.
//
// To go live: set GUESTY_CLIENT_ID and GUESTY_CLIENT_SECRET, then implement
// `fetchLive()` below. Until then we return the spreadsheet seed values.
// ---------------------------------------------------------------------------

export const guestyConnector: Connector = {
  id: "guesty",
  label: "Guesty (STR)",

  isConfigured() {
    return Boolean(env("GUESTY_CLIENT_ID") && env("GUESTY_CLIENT_SECRET"));
  },

  async fetchMetrics(ctx: FetchContext): Promise<MetricRecord[]> {
    if (this.isConfigured()) {
      return fetchLive(ctx);
    }
    return seedRecordsForSource("guesty");
  },
};

// --- Live implementation (stub) -------------------------------------------
async function fetchLive(ctx: FetchContext): Promise<MetricRecord[]> {
  const token = await getAccessToken();
  const listings = propertiesForSource("guesty");
  const records: MetricRecord[] = [];

  for (const property of listings) {
    const listingId = property.sources.guesty!;
    // TODO: replace with real Guesty calls. Shape of the work:
    //   1. GET /v1/reservations for the period -> sum `money.netAmount` => revenue
    //   2. GET /v1/listings/{id}/calendar    -> booked nights / total nights => occupancy
    //   3. Average nightly rate => averageDailyRate
    //   4. Avg (checkIn - bookingDate)        => bookingLeadTimeDays
    void token;
    void listingId;
    void ctx;
    // Until implemented, fall back to seed so the dashboard stays populated.
    records.push(...seedRecordsForSource("guesty").filter((r) => r.propertyId === property.id));
  }
  return records;
}

async function getAccessToken(): Promise<string> {
  // POST https://open-api.guesty.com/oauth2/token
  //   grant_type=client_credentials&scope=open-api
  //   client_id / client_secret from env
  throw new Error(
    "Guesty live fetch not implemented yet. Set credentials and implement getAccessToken().",
  );
}
