CREATE TABLE `org_statements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`org_sub` text NOT NULL,
	`project_id` integer,
	`title` text NOT NULL,
	`body_md` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `project_resources` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` integer NOT NULL,
	`title` text NOT NULL,
	`url` text NOT NULL,
	`description` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
