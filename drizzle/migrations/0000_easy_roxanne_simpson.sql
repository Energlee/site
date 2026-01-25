CREATE TABLE `profiles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`auth0_sub` text NOT NULL,
	`role` text NOT NULL,
	`email` text,
	`display_name` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`org_name` text,
	`org_scale` text,
	`org_address` text,
	`org_zip` text,
	`org_lat` real,
	`org_lng` real,
	`org_description` text,
	`community_address` text,
	`community_zip` text,
	`community_lat` real,
	`community_lng` real,
	`dev_company_name` text,
	`dev_company_url` text,
	`dev_description` text,
	`dev_hq_address` text,
	`dev_hq_zip` text,
	`dev_hq_lat` real,
	`dev_hq_lng` real
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profiles_auth0_sub_unique` ON `profiles` (`auth0_sub`);