# Crossover LLC — Real Estate Assets Dashboard

A web dashboard for the family's real estate portfolio: short-term rentals and
self-storage facilities. It shows revenue, occupancy, expenses, and cash flow
per property, rolls them up across the portfolio, and tracks manager payouts.

Built to mirror the **2026 Crossover LLC** spreadsheet, with a data pipeline
designed to pull **live** numbers from each underlying system.

## Data sources

| Source        | What it feeds                                   | Properties |
| ------------- | ----------------------------------------------- | ---------- |
| **Guesty**    | Revenue, occupancy, ADR, booking lead time      | Burnside, Osprey |
| **Store Edge**| Revenue (only)                                  | Frostproof |
| **Unit Trac** | Revenue, occupancy, expenses per facility       | All storage |
| **PayPal/CashApp** | Manager payouts                            | All |

Each source is a **connector** (`lib/connectors/`). The dashboard reads one
normalized schema, so it never has to know where a number came from. Until you
add API credentials, every connector returns the **January 2026 spreadsheet
numbers** ("SEED" mode). Add credentials and a source flips to "LIVE" — no UI
changes needed.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

The dashboard self-seeds on first load, so it's never empty. Click **Sync data**
(top right) to re-pull from every connector.

## Going live (adding real data)

1. Copy `.env.example` to `.env.local`.
2. Fill in credentials for the source(s) you want live. Leave the rest blank —
   they keep using seed data.
3. Implement the live fetch in that connector (each file has a `fetchLive()`
   stub with the exact API endpoints documented inline). The connector's
   `isConfigured()` already detects the credentials and flips it to LIVE.
4. Restart, then **Sync data**.

The header shows a badge per source — `LIVE`, `SEED`, or `ERROR` (hover for the
error) — so you always know what's real.

## How it's wired

```
lib/
  types.ts            normalized schema (MetricRecord, Payout, Property…)
  properties.ts       the portfolio + which source feeds each property
  seed.ts             Jan 2026 + historical numbers from the spreadsheet
  metrics.ts          derived figures (cash flow, expense ratio) + roll-ups
  store.ts            persists the latest synced snapshot (data/store.json)
  connectors/
    types.ts          the Connector contract
    guesty.ts         STR connector
    storedge.ts       Frostproof revenue connector
    unittrac.ts       storage connector
    paypal.ts         payouts connector (+ sendPayout)
    index.ts          sync orchestrator: pulls + merges all sources
app/
  page.tsx            the dashboard
  api/sync            POST — re-pull from all connectors
  api/portfolio       GET  — current snapshot (raw JSON)
  api/payouts         POST — initiate a manager payout
```

Cash flow, expense ratio, and portfolio totals are **computed** in `metrics.ts`
(never stored), so the math is consistent everywhere:

- `cash flow = revenue − expenses − debt service`
- `expense ratio = expenses / revenue`

Run a sync from the command line (handy for a future cron job):

```bash
npm run sync
```

## Notes

- **CashApp** has no general business payouts API; CashApp payments are tracked
  manually (method `cashapp`) and reconciled. PayPal payouts can be sent for
  real once credentials are added.
- The local data store (`data/store.json`) is gitignored — it's a cache of the
  last sync, regenerated on demand.
- Historical comparison figures (prior-year cash flow) are transcribed from the
  spreadsheet's comparison columns and shown as the trend bars on each card.
