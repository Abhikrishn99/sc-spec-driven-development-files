CREATE TABLE `therapies` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `description` text NOT NULL,
  `duration_minutes` integer NOT NULL
);

CREATE TABLE `ailment_therapies` (
  `ailment_id` integer NOT NULL,
  `therapy_id` integer NOT NULL,
  PRIMARY KEY (`ailment_id`, `therapy_id`),
  FOREIGN KEY (`ailment_id`) REFERENCES `ailments`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`therapy_id`) REFERENCES `therapies`(`id`) ON DELETE CASCADE
);
