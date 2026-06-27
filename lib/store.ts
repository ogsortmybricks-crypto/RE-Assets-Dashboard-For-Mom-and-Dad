import { promises as fs } from "fs";
import path from "path";
import type { PortfolioSnapshot } from "./types";
import { runSync } from "./connectors";
import { CURRENT_PERIOD } from "./seed";

// ---------------------------------------------------------------------------
// Store — persistence for the latest synced snapshot.
//
// A JSON file keeps the app dependency-free and trivial to run. The interface
// (read / write) is deliberately small so it can be swapped for SQLite/Postgres
// later without touching callers.
// ---------------------------------------------------------------------------

const STORE_PATH = path.join(process.cwd(), "data", "store.json");

async function readFile(): Promise<PortfolioSnapshot | null> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    return JSON.parse(raw) as PortfolioSnapshot;
  } catch {
    return null;
  }
}

async function writeFile(snapshot: PortfolioSnapshot): Promise<void> {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(snapshot, null, 2), "utf8");
}

/** Run a fresh sync from all connectors and persist the result. */
export async function sync(period: string = CURRENT_PERIOD): Promise<PortfolioSnapshot> {
  const snapshot = await runSync(period);
  await writeFile(snapshot);
  return snapshot;
}

/**
 * Get the current snapshot. If nothing has been synced yet (fresh checkout),
 * run a sync first so the dashboard is never empty.
 */
export async function getSnapshot(): Promise<PortfolioSnapshot> {
  const existing = await readFile();
  if (existing) return existing;
  return sync();
}
