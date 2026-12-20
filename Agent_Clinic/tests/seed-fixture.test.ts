import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyPendingMigrations } from "../src/db/migrator";
import { seedClinic, seedFixture } from "../src/db/seeder";

const MIGRATIONS_DIR = join(process.cwd(), "migrations");

describe("seedFixture", () => {
  let dir: string;
  let sqlite: Database.Database;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "agentclinic-seed-"));
    sqlite = new Database(join(dir, "fixture.db"));
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
    applyPendingMigrations(sqlite, MIGRATIONS_DIR);
  });

  afterEach(() => {
    sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it("inserts the expected fixture on a fresh database", () => {
    seedClinic(sqlite);
    const r = seedFixture(sqlite);
    expect(r.agentsInserted).toBe(3);
    expect(r.ailmentsInserted).toBe(5);
    expect(r.therapiesInserted).toBe(4);
    expect(r.appointmentsInserted).toBe(2);
    // 5 ailment↔therapy links + 4 agent↔ailment reports
    expect(r.linksInserted).toBe(9);

    const counts = {
      agents: sqlite.prepare("SELECT COUNT(*) AS c FROM agents").get() as {
        c: number;
      },
      ailments: sqlite.prepare("SELECT COUNT(*) AS c FROM ailments").get() as {
        c: number;
      },
      therapies: sqlite
        .prepare("SELECT COUNT(*) AS c FROM therapies")
        .get() as { c: number },
      appointments: sqlite
        .prepare("SELECT COUNT(*) AS c FROM appointments")
        .get() as { c: number },
      ailmentTherapies: sqlite
        .prepare("SELECT COUNT(*) AS c FROM ailment_therapies")
        .get() as { c: number },
      agentAilments: sqlite
        .prepare("SELECT COUNT(*) AS c FROM agent_ailments")
        .get() as { c: number }
    };
    expect(counts.agents.c).toBe(3);
    expect(counts.ailments.c).toBe(5);
    expect(counts.therapies.c).toBe(4);
    expect(counts.appointments.c).toBe(2);
    expect(counts.ailmentTherapies.c).toBe(5);
    expect(counts.agentAilments.c).toBe(4);
  });

  it("is idempotent — a second run inserts nothing", () => {
    seedClinic(sqlite);
    seedFixture(sqlite);
    const r2 = seedFixture(sqlite);
    expect(r2).toEqual({
      agentsInserted: 0,
      ailmentsInserted: 0,
      therapiesInserted: 0,
      linksInserted: 0,
      appointmentsInserted: 0
    });
  });

  it("produces a valid dependency graph — every link references real rows", () => {
    seedClinic(sqlite);
    seedFixture(sqlite);

    const orphans = sqlite
      .prepare(
        `SELECT COUNT(*) AS c FROM ailment_therapies at
         LEFT JOIN ailments a ON a.id = at.ailment_id
         LEFT JOIN therapies t ON t.id = at.therapy_id
         WHERE a.id IS NULL OR t.id IS NULL`
      )
      .get() as { c: number };
    expect(orphans.c).toBe(0);

    const orphanReports = sqlite
      .prepare(
        `SELECT COUNT(*) AS c FROM agent_ailments aa
         LEFT JOIN agents ag ON ag.id = aa.agent_id
         LEFT JOIN ailments al ON al.id = aa.ailment_id
         WHERE ag.id IS NULL OR al.id IS NULL`
      )
      .get() as { c: number };
    expect(orphanReports.c).toBe(0);
  });
});
