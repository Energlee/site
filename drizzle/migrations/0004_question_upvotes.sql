CREATE TABLE `question_upvotes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`question_id` integer NOT NULL,
	`user_sub` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
CREATE UNIQUE INDEX `question_upvotes_question_user_idx` ON `question_upvotes` (`question_id`, `user_sub`);
