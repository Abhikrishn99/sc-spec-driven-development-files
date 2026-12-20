CREATE TABLE `appointments` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `agent_id` integer NOT NULL,
  `therapy_id` integer NOT NULL,
  `scheduled_at` integer NOT NULL,
  `status` text NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`agent_id`) REFERENCES `agents`(`id`),
  FOREIGN KEY (`therapy_id`) REFERENCES `therapies`(`id`)
);
