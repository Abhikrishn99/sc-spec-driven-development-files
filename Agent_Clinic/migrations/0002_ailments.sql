CREATE TABLE `ailments` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `description` text NOT NULL,
  `severity` text NOT NULL
);

CREATE TABLE `agent_ailments` (
  `agent_id` integer NOT NULL,
  `ailment_id` integer NOT NULL,
  `reported_at` integer NOT NULL,
  PRIMARY KEY (`agent_id`, `ailment_id`),
  FOREIGN KEY (`agent_id`) REFERENCES `agents`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`ailment_id`) REFERENCES `ailments`(`id`) ON DELETE CASCADE
);
