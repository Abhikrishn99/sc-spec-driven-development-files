CREATE TABLE `agents` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `model` text NOT NULL,
  `intake_notes` text,
  `created_at` integer NOT NULL
);
