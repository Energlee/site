CREATE TABLE `project_stars` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` integer NOT NULL,
	`org_sub` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
ALTER TABLE `profiles` ADD `summary` text;--> statement-breakpoint
ALTER TABLE `profiles` ADD `contact` text;