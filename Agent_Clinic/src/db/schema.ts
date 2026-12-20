import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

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

export const agents = sqliteTable("agents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  model: text("model").notNull(),
  intakeNotes: text("intake_notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  deletedAt: integer("deleted_at", { mode: "timestamp" })
});

export const ailments = sqliteTable("ailments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  severity: text("severity", {
    enum: ["mild", "concerning", "severe"]
  }).notNull(),
  deletedAt: integer("deleted_at", { mode: "timestamp" })
});

export const agentAilments = sqliteTable(
  "agent_ailments",
  {
    agentId: integer("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    ailmentId: integer("ailment_id")
      .notNull()
      .references(() => ailments.id, { onDelete: "cascade" }),
    reportedAt: integer("reported_at", { mode: "timestamp" }).notNull()
  },
  (t) => ({
    pk: primaryKey({ columns: [t.agentId, t.ailmentId] })
  })
);

export const therapies = sqliteTable("therapies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  deletedAt: integer("deleted_at", { mode: "timestamp" })
});

export const ailmentTherapies = sqliteTable(
  "ailment_therapies",
  {
    ailmentId: integer("ailment_id")
      .notNull()
      .references(() => ailments.id, { onDelete: "cascade" }),
    therapyId: integer("therapy_id")
      .notNull()
      .references(() => therapies.id, { onDelete: "cascade" })
  },
  (t) => ({
    pk: primaryKey({ columns: [t.ailmentId, t.therapyId] })
  })
);

export const appointments = sqliteTable("appointments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  agentId: integer("agent_id")
    .notNull()
    .references(() => agents.id),
  therapyId: integer("therapy_id")
    .notNull()
    .references(() => therapies.id),
  scheduledAt: integer("scheduled_at", { mode: "timestamp" }).notNull(),
  status: text("status", {
    enum: ["scheduled", "completed", "cancelled"]
  }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull()
});

export type ClinicInfo = typeof clinicInfo.$inferSelect;
export type MigrationApplied = typeof migrationsApplied.$inferSelect;
export type Agent = typeof agents.$inferSelect;
export type Ailment = typeof ailments.$inferSelect;
export type Severity = Ailment["severity"];
export type AgentAilment = typeof agentAilments.$inferSelect;
export type Therapy = typeof therapies.$inferSelect;
export type AilmentTherapy = typeof ailmentTherapies.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type AppointmentStatus = Appointment["status"];
