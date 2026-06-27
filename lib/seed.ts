import type { MetricRecord, Payout, SourceId } from "./types";

// ---------------------------------------------------------------------------
// Seed data — transcribed from "2026 Crossover LLC - Jan.pdf".
//
// This is what every connector returns *until* real API credentials are wired
// in. It lets the dashboard work today and gives the connectors a known-good
// shape to match against once live data starts flowing.
//
// CURRENT period is January 2026 ("2026-01") with the full metric breakdown.
// PRIOR years carry only the cash-flow figure, exactly as the spreadsheet's
// comparison columns do (left-to-right = most recent first).
// ---------------------------------------------------------------------------

export const CURRENT_PERIOD = "2026-01";

/** Helper: build the current-month record for a property. */
function current(
  propertyId: string,
  source: SourceId,
  m: Omit<MetricRecord, "propertyId" | "period" | "source">,
): MetricRecord {
  return { propertyId, period: CURRENT_PERIOD, source, ...m };
}

/** Helper: build prior-year cash-flow-only comparison records. */
function priorCashFlows(
  propertyId: string,
  source: SourceId,
  byYear: Record<string, number>,
): MetricRecord[] {
  return Object.entries(byYear).map(([year, cashFlow]) => ({
    propertyId,
    period: year,
    source,
    cashFlow,
  }));
}

// --- Short-term rentals (Guesty) ------------------------------------------
const STR_RECORDS: MetricRecord[] = [
  current("burnside", "guesty", {
    revenue: 2805,
    expenses: 1226,
    debtService: 3296,
    occupancy: 0.63,
    averageDailyRate: 127,
    bookingLeadTimeDays: 13,
  }),
  ...priorCashFlows("burnside", "guesty", { "2025": -1177 }),

  current("osprey", "guesty", {
    revenue: 1940,
    expenses: 1952,
    debtService: 2495.64,
    occupancy: 0.43,
    averageDailyRate: 149,
    bookingLeadTimeDays: 18,
  }),
  ...priorCashFlows("osprey", "guesty", {
    "2025": -2551,
    "2024": -2319,
    "2023": -2662,
  }),
];

// --- Self-storage (Unit Trac; Frostproof revenue via Store Edge) ----------
const STORAGE_RECORDS: MetricRecord[] = [
  current("benton", "unittrac", {
    revenue: 2200,
    expenses: 89, // expense ratio 4%; no separate debt service
    occupancy: 0.95,
    pricePerSqFt: 0.58,
  }),
  ...priorCashFlows("benton", "unittrac", {
    "2025": 1056,
    "2024": 2094,
    "2023": 1649,
    "2022": 862,
  }),

  current("ocoee", "unittrac", {
    revenue: 3986,
    expenses: 182,
    debtService: 1475,
    occupancy: 0.9,
  }),
  ...priorCashFlows("ocoee", "unittrac", {
    "2025": 1165,
    "2024": 1043,
    "2023": 1930,
    "2022": 975,
  }),

  // Frostproof: revenue is sourced from Store Edge, everything else Unit Trac.
  current("frostproof", "storedge", {
    revenue: 14150,
    expenses: 1851,
    debtService: 6300,
    occupancy: 0.83,
    pricePerSqFt: 0.8,
  }),
  ...priorCashFlows("frostproof", "unittrac", {
    "2025": 5040,
    "2024": 4176,
    "2023": 6589,
  }),

  current("calhoun", "unittrac", {
    revenue: 1800,
    expenses: 135,
    debtService: 728,
    occupancy: 0.9,
  }),
  ...priorCashFlows("calhoun", "unittrac", { "2025": 234, "2024": -180 }),

  current("scranton", "unittrac", {
    revenue: 576,
    expenses: 98,
    debtService: 478,
    occupancy: 0.68,
  }),
  ...priorCashFlows("scranton", "unittrac", { "2025": 1069, "2024": 118 }),

  current("amity", "unittrac", {
    revenue: 3230,
    expenses: 176,
    debtService: 1600,
    occupancy: 0.84,
  }),
  ...priorCashFlows("amity", "unittrac", { "2025": 1194, "2024": 488 }),
];

/** All seed metric records, keyed by the source that owns them. */
export function seedRecordsForSource(source: SourceId): MetricRecord[] {
  const all = [...STR_RECORDS, ...STORAGE_RECORDS];
  return all.filter((r) => r.source === source);
}

export const ALL_SEED_RECORDS: MetricRecord[] = [
  ...STR_RECORDS,
  ...STORAGE_RECORDS,
];

// --- Manager payouts (PayPal / CashApp) -----------------------------------
// Example pending payouts so the payout workflow is visible. Replace with live
// PayPal/CashApp data once connected.
export const SEED_PAYOUTS: Payout[] = [
  {
    id: "payout-frostproof-2026-01",
    propertyId: "frostproof",
    managerName: "Frostproof Manager",
    amount: 500,
    currency: "USD",
    status: "pending",
    method: "paypal",
    period: CURRENT_PERIOD,
    note: "Monthly management fee",
    createdAt: "2026-01-31T12:00:00.000Z",
  },
  {
    id: "payout-ocoee-2026-01",
    propertyId: "ocoee",
    managerName: "Ocoee Manager",
    amount: 250,
    currency: "USD",
    status: "pending",
    method: "cashapp",
    period: CURRENT_PERIOD,
    note: "Monthly management fee",
    createdAt: "2026-01-31T12:00:00.000Z",
  },
];
