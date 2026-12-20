import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const clinicInfo = sqliteTable("clinic_info", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  openedAt: integer("opened_at", { mode: "timestamp" }).notNull()
});

export const migrationsApplied = sqliteTable("__migrations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  filename: text("filename").notNull().unique(),
  appliedAt: integer("applied_at", { mode: "timestamp" }).notNull()
});

export type ClinicInfo = typeof clinicInfo.$inferSelect;
export type MigrationApplied = typeof migrationsApplied.$inferSelect;
