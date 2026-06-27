// CLI sync — run `npm run sync` to pull from all connectors and write the
// store without starting the web server. Handy for cron jobs later.
import { sync } from "../lib/store";

sync()
  .then((snapshot) => {
    console.log(`Synced ${snapshot.records.length} records at ${snapshot.syncedAt}`);
    for (const s of snapshot.sources) {
      console.log(`  - ${s.label}: ${s.mode} (${s.recordCount})`);
    }
  })
  .catch((err) => {
    console.error("Sync failed:", err);
    process.exit(1);
  });
