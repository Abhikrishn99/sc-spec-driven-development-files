import type Database from "better-sqlite3";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export type MigrationResult = {
  applied: string[];
  alreadyApplied: string[];
};

export function applyPendingMigrations(
  db: Database.Database,
  migrationsDir: string
): MigrationResult {
  db.exec(`
    CREATE TABLE IF NOT EXISTS __migrations (
      id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      filename text NOT NULL UNIQUE,
      applied_at integer NOT NULL
    );
  `);

  const alreadyAppliedRows = db
    .prepare<[], { filename: string }>("SELECT filename FROM __migrations")
    .all();
  const alreadyApplied = new Set(alreadyAppliedRows.map((row) => row.filename));

  const allFiles = readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const pending = allFiles.filter((name) => !alreadyApplied.has(name));

  const insert = db.prepare(
    "INSERT INTO __migrations (filename, applied_at) VALUES (?, ?)"
  );
  const tx = db.transaction((names: string[]) => {
    for (const name of names) {
      const sql = readFileSync(resolve(migrationsDir, name), "utf8");
      db.exec(sql);
      insert.run(name, Math.floor(Date.now() / 1000));
    }
  });
  tx(pending);

  return {
    applied: pending,
    alreadyApplied: Array.from(alreadyApplied)
  };
}
