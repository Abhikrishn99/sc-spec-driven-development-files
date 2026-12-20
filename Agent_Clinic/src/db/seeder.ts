import type Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { clinicInfo } from "./schema";

export type SeedResult = {
  inserted: boolean;
  existingCount: number;
};

export function seedClinic(sqlite: Database.Database): SeedResult {
  const db = drizzle(sqlite, { schema: { clinicInfo } });
  const existing = db.select().from(clinicInfo).all();
  if (existing.length > 0) {
    return { inserted: false, existingCount: existing.length };
  }
  db.insert(clinicInfo)
    .values({
      name: "AgentClinic",
      tagline: "Where agents go for relief from their humans.",
      openedAt: new Date()
    })
    .run();
  return { inserted: true, existingCount: 0 };
}
