CREATE TABLE `gallery_entries` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id` text NOT NULL,
	`author` text NOT NULL,
	`created_at` text NOT NULL,
	`piece` text NOT NULL,
	`show_back` integer NOT NULL,
	`token_hash` text NOT NULL,
	`reported_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gallery_entries_id_unique` ON `gallery_entries` (`id`);--> statement-breakpoint
CREATE INDEX `gallery_reported` ON `gallery_entries` (`reported_at`);--> statement-breakpoint
CREATE TABLE `gallery_limits` (
	`bucket` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL,
	`counter` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `gallery_expiry` ON `gallery_limits` (`expires_at`);