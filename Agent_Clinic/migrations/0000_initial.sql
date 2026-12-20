-- Phase 0 — walking skeleton. Matches src/db/schema.ts exactly.
-- Running `npm run db:generate` would regenerate equivalent SQL via drizzle-kit.

CREATE TABLE `clinic_info` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `tagline` text NOT NULL,
  `opened_at` integer NOT NULL
);

CREATE TABLE `__migrations` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `filename` text NOT NULL UNIQUE,
  `applied_at` integer NOT NULL
);
