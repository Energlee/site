CREATE TABLE `question_categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` integer NOT NULL,
	`name` text NOT NULL,
	`created_by_sub` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_polls` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` integer,
	`org_sub` text,
	`scope` text NOT NULL,
	`question` text NOT NULL,
	`type` text NOT NULL,
	`options_json` text,
	`active` integer DEFAULT true NOT NULL,
	`pinned` integer DEFAULT false NOT NULL,
	`created_by_sub` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_polls`("id", "project_id", "org_sub", "scope", "question", "type", "options_json", "active", "pinned", "created_by_sub", "created_at") SELECT "id", "project_id", "org_sub", "scope", "question", "type", "options_json", "active", "pinned", "created_by_sub", "created_at" FROM `polls`;--> statement-breakpoint
DROP TABLE `polls`;--> statement-breakpoint
ALTER TABLE `__new_polls` RENAME TO `polls`;--> statement-breakpoint
PRAGMA foreign_keys=ON;