ALTER TABLE `project_resources` ADD `resource_type` text DEFAULT 'resource' NOT NULL;--> statement-breakpoint
ALTER TABLE `project_resources` ADD `contact_email` text;--> statement-breakpoint
ALTER TABLE `project_resources` ADD `contact_phone` text;