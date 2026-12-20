ALTER TABLE `agents` ADD COLUMN `deleted_at` integer;
ALTER TABLE `ailments` ADD COLUMN `deleted_at` integer;
ALTER TABLE `therapies` ADD COLUMN `deleted_at` integer;
