-- Phase 0 — walking skeleton. Matches the clinic_info table in src/db/schema.ts.
-- The __migrations tracking table is created by scripts/migrate.ts on first run
-- (it is schema for the runner, not for the clinic), so it is not re-created here.
-- Running `npm run db:generate` would emit equivalent SQL from src/db/schema.ts.

CREATE TABLE `clinic_info` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `tagline` text NOT NULL,
  `opened_at` integer NOT NULL
);
