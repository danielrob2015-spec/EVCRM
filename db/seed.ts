import "dotenv/config";
import { runSeedImport } from "../lib/importSeed";

// CLI entry point: `npm run db:seed`. Safe to re-run — see lib/importSeed.ts
// for the upsert rules that protect edits made in the app.
runSeedImport()
  .then((stats) => {
    console.log("Seed complete:", stats);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
