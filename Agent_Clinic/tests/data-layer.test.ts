import Database from "better-sqlite3";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyPendingMigrations } from "../src/db/migrator";
import { seedClinic } from "../src/db/seeder";

describe("applyPendingMigrations", () => {
  let migrationsDir: string;
  let db: Database.Database;

  beforeEach(() => {
    migrationsDir = mkdtempSync(join(tmpdir(), "agentclinic-mig-"));
    writeFileSync(
      resolve(migrationsDir, "0000_initial.sql"),
      "CREATE TABLE clinic_info (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, tagline TEXT NOT NULL, opened_at INTEGER NOT NULL);"
    );
    db = new Database(":memory:");
  });

  afterEach(() => {
    db.close();
    rmSync(migrationsDir, { recursive: true, force: true });
  });

  it("creates __migrations and applies the pending file on first run", () => {
    const result = applyPendingMigrations(db, migrationsDir);
    expect(result.applied).toEqual(["0000_initial.sql"]);
    const rows = db
      .prepare<[], { filename: string }>("SELECT filename FROM __migrations")
      .all();
    expect(rows).toHaveLength(1);
    expect(rows[0].filename).toBe("0000_initial.sql");
  });

  it("is a no-op on the second run", () => {
    applyPendingMigrations(db, migrationsDir);
    const second = applyPendingMigrations(db, migrationsDir);
    expect(second.applied).toEqual([]);
    const row = db
      .prepare<[], { c: number }>("SELECT COUNT(*) AS c FROM __migrations")
      .get();
    expect(row?.c).toBe(1);
  });

  it("applies new migration files added after the first run", () => {
    applyPendingMigrations(db, migrationsDir);
    writeFileSync(
      resolve(migrationsDir, "0001_add_notes.sql"),
      "ALTER TABLE clinic_info ADD COLUMN notes TEXT;"
    );
    const result = applyPendingMigrations(db, migrationsDir);
    expect(result.applied).toEqual(["0001_add_notes.sql"]);
  });
});

describe("seedClinic", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(":memory:");
    db.exec(
      "CREATE TABLE clinic_info (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, tagline TEXT NOT NULL, opened_at INTEGER NOT NULL);"
    );
  });

  afterEach(() => {
    db.close();
  });

  it("inserts one AgentClinic row on first run", () => {
    const result = seedClinic(db);
    expect(result.inserted).toBe(true);
    expect(result.existingCount).toBe(0);
    const rows = db
      .prepare<[], { name: string; tagline: string }>(
        "SELECT name, tagline FROM clinic_info"
      )
      .all();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({
      name: "AgentClinic",
      tagline: "Where agents go for relief from their humans."
    });
  });

  it("does nothing on the second run", () => {
    seedClinic(db);
    const second = seedClinic(db);
    expect(second.inserted).toBe(false);
    expect(second.existingCount).toBe(1);
    const row = db
      .prepare<[], { c: number }>("SELECT COUNT(*) AS c FROM clinic_info")
      .get();
    expect(row?.c).toBe(1);
  });
});
