import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq, isNotNull, isNull } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyPendingMigrations } from "../src/db/migrator";
import { agents, ailments, therapies } from "../src/db/schema";
import { seedClinic, seedFixture } from "../src/db/seeder";

const MIGRATIONS_DIR = join(process.cwd(), "migrations");

describe("soft-delete", () => {
  let dir: string;
  let sqlite: Database.Database;
  let db: ReturnType<typeof drizzle>;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "agentclinic-softdel-"));
    sqlite = new Database(join(dir, "softdel.db"));
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
    applyPendingMigrations(sqlite, MIGRATIONS_DIR);
    seedClinic(sqlite);
    seedFixture(sqlite);
    db = drizzle(sqlite, { schema: { agents, ailments, therapies } });
  });

  afterEach(() => {
    sqlite.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it("the live view (deletedAt IS NULL) hides retired rows", () => {
    const beforeLive = db
      .select()
      .from(agents)
      .where(isNull(agents.deletedAt))
      .all();
    expect(beforeLive.length).toBe(3);

    const victim = beforeLive[0];
    db.update(agents)
      .set({ deletedAt: new Date() })
      .where(eq(agents.id, victim.id))
      .run();

    const afterLive = db
      .select()
      .from(agents)
      .where(isNull(agents.deletedAt))
      .all();
    expect(afterLive.length).toBe(2);
    expect(afterLive.find((a) => a.id === victim.id)).toBeUndefined();
  });

  it("the shelf view (deletedAt IS NOT NULL) shows exactly retired rows", () => {
    const [a, b] = db.select().from(agents).all();
    db.update(agents)
      .set({ deletedAt: new Date() })
      .where(eq(agents.id, a.id))
      .run();
    db.update(agents)
      .set({ deletedAt: new Date() })
      .where(eq(agents.id, b.id))
      .run();

    const shelf = db
      .select({ id: agents.id })
      .from(agents)
      .where(isNotNull(agents.deletedAt))
      .all();
    expect(shelf.map((r) => r.id).sort()).toEqual([a.id, b.id].sort());
  });

  it("reinstate (set deletedAt to null) returns the row to the live view", () => {
    const [a] = db.select().from(agents).all();
    db.update(agents)
      .set({ deletedAt: new Date() })
      .where(eq(agents.id, a.id))
      .run();
    expect(
      db
        .select()
        .from(agents)
        .where(isNull(agents.deletedAt))
        .all()
        .find((r) => r.id === a.id)
    ).toBeUndefined();

    db.update(agents)
      .set({ deletedAt: null })
      .where(eq(agents.id, a.id))
      .run();
    expect(
      db
        .select()
        .from(agents)
        .where(isNull(agents.deletedAt))
        .all()
        .find((r) => r.id === a.id)?.id
    ).toBe(a.id);
    expect(
      db
        .select()
        .from(agents)
        .where(isNotNull(agents.deletedAt))
        .all()
        .find((r) => r.id === a.id)
    ).toBeUndefined();
  });

  it("retiring an agent leaves their reported-ailment join rows intact (no cascade)", () => {
    const [a] = db.select().from(agents).all();
    const joinBefore = sqlite
      .prepare("SELECT COUNT(*) AS c FROM agent_ailments WHERE agent_id = ?")
      .get(a.id) as { c: number };
    expect(joinBefore.c).toBeGreaterThan(0);

    db.update(agents)
      .set({ deletedAt: new Date() })
      .where(eq(agents.id, a.id))
      .run();

    const joinAfter = sqlite
      .prepare("SELECT COUNT(*) AS c FROM agent_ailments WHERE agent_id = ?")
      .get(a.id) as { c: number };
    expect(joinAfter.c).toBe(joinBefore.c);
  });

  it("retiring an agent leaves their appointments intact (no cascade)", () => {
    const [a] = db.select().from(agents).all();
    const apptBefore = sqlite
      .prepare("SELECT COUNT(*) AS c FROM appointments WHERE agent_id = ?")
      .get(a.id) as { c: number };

    db.update(agents)
      .set({ deletedAt: new Date() })
      .where(eq(agents.id, a.id))
      .run();

    const apptAfter = sqlite
      .prepare("SELECT COUNT(*) AS c FROM appointments WHERE agent_id = ?")
      .get(a.id) as { c: number };
    expect(apptAfter.c).toBe(apptBefore.c);
  });
});
