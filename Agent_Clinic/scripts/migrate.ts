import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { sqlite } from "../src/db/client";

const MIGRATIONS_DIR = resolve(process.cwd(), "migrations");

function ensureMigrationsTable(): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS __migrations (
      id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      filename text NOT NULL UNIQUE,
      applied_at integer NOT NULL
    );
  `);
}

function appliedFilenames(): Set<string> {
  const rows = sqlite
    .prepare<[], { filename: string }>("SELECT filename FROM __migrations")
    .all();
  return new Set(rows.map((row) => row.filename));
}

function run(): void {
  ensureMigrationsTable();
  const already = appliedFilenames();

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  const pending = files.filter((name) => !already.has(name));
  if (pending.length === 0) {
    console.log("[migrate] up to date — no pending migrations");
    return;
  }

  const insert = sqlite.prepare(
    "INSERT INTO __migrations (filename, applied_at) VALUES (?, ?)"
  );

  const tx = sqlite.transaction((names: string[]) => {
    for (const name of names) {
      const sql = readFileSync(resolve(MIGRATIONS_DIR, name), "utf8");
      sqlite.exec(sql);
      insert.run(name, Math.floor(Date.now() / 1000));
      console.log(`[migrate] applied ${name}`);
    }
  });

  tx(pending);
  console.log(`[migrate] applied ${pending.length} migration(s)`);
}

run();
