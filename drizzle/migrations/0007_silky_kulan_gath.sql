ALTER TABLE `project_resources` ADD `starred` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `project_resources` ADD `star_reason` text;