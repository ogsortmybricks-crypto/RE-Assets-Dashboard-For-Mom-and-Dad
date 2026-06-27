import type { Property } from "./types";

// ---------------------------------------------------------------------------
// The portfolio — every property from the "2026 Crossover LLC" spreadsheet,
// mapped to the source(s) that feed its numbers.
//
//   STRs            -> Guesty           (revenue, occupancy, ADR, lead time)
//   Frostproof      -> Store Edge       (revenue) + Unit Trac (the rest)
//   Other storage   -> Unit Trac        (revenue per facility)
//   Manager payouts -> PayPal / CashApp
//
// The `sources` map's value is the id this property has *inside that system*
// (a Guesty listing id, a Unit Trac facility id, etc.). They're placeholders
// today; replace them with the real ids when you wire up credentials.
// ---------------------------------------------------------------------------

export const PROPERTIES: Property[] = [
  // --- Short-term rentals (Guesty) --------------------------------------
  {
    id: "burnside",
    name: "Burnside",
    assetType: "str",
    sources: { guesty: "guesty-listing-burnside" },
    manager: "TBD",
  },
  {
    id: "osprey",
    name: "Osprey",
    assetType: "str",
    sources: { guesty: "guesty-listing-osprey" },
    manager: "TBD",
  },

  // --- Self-storage (Unit Trac; Frostproof also via Store Edge) ----------
  {
    id: "benton",
    name: "Crossover Benton",
    assetType: "storage",
    sources: { unittrac: "unittrac-facility-benton" },
    manager: "TBD",
  },
  {
    id: "ocoee",
    name: "Crossover Ocoee",
    assetType: "storage",
    sources: { unittrac: "unittrac-facility-ocoee" },
    manager: "TBD",
  },
  {
    id: "frostproof",
    name: "Crossover Frostproof",
    assetType: "storage",
    // Revenue comes from Store Edge; occupancy/expenses from Unit Trac.
    sources: {
      storedge: "storedge-facility-frostproof",
      unittrac: "unittrac-facility-frostproof",
    },
    squareFeet: 17600,
    manager: "TBD",
  },
  {
    id: "calhoun",
    name: "Crossover Calhoun",
    assetType: "storage",
    sources: { unittrac: "unittrac-facility-calhoun" },
    manager: "TBD",
  },
  {
    id: "scranton",
    name: "Crossover Scranton",
    assetType: "storage",
    sources: { unittrac: "unittrac-facility-scranton" },
    manager: "TBD",
  },
  {
    id: "amity",
    name: "Crossover Amity",
    assetType: "storage",
    sources: { unittrac: "unittrac-facility-amity" },
    manager: "TBD",
  },
];

export const PROPERTIES_BY_ID: Record<string, Property> = Object.fromEntries(
  PROPERTIES.map((p) => [p.id, p]),
);

export function propertiesForSource(source: string): Property[] {
  return PROPERTIES.filter((p) => source in p.sources);
}
