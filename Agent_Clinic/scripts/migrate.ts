import { resolve } from "node:path";
import { sqlite } from "../src/db/client";
import { applyPendingMigrations } from "../src/db/migrator";

const result = applyPendingMigrations(
  sqlite,
  resolve(process.cwd(), "migrations")
);

if (result.applied.length === 0) {
  console.log("[migrate] up to date — no pending migrations");
} else {
  for (const name of result.applied) {
    console.log(`[migrate] applied ${name}`);
  }
  console.log(`[migrate] applied ${result.applied.length} migration(s)`);
}
