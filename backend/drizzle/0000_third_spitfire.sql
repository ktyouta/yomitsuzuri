CREATE TABLE `author_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` text NOT NULL,
	`name` text NOT NULL,
	`sort_order` integer NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`book_id`) REFERENCES `book_transaction`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `author_transaction_book_id_idx` ON `author_transaction` (`book_id`);--> statement-breakpoint
CREATE TABLE `book_tag_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`book_id` text NOT NULL,
	`tag_id` text NOT NULL,
	`sort_order` integer NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user_master`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`book_id`,`user_id`) REFERENCES `book_transaction`(`id`,`user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tag_id`,`user_id`) REFERENCES `tag_master`(`id`,`user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `book_tag_transaction_book_id_tag_id_unique` ON `book_tag_transaction` (`book_id`,`tag_id`);--> statement-breakpoint
CREATE INDEX `book_tag_transaction_book_id_idx` ON `book_tag_transaction` (`book_id`);--> statement-breakpoint
CREATE INDEX `book_tag_transaction_tag_id_idx` ON `book_tag_transaction` (`tag_id`);--> statement-breakpoint
CREATE TABLE `book_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`title` text NOT NULL,
	`published_date` text,
	`reading_status_id` integer DEFAULT 1 NOT NULL,
	`current_page` integer,
	`memo` text,
	`icon_id` integer DEFAULT 1 NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user_master`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reading_status_id`) REFERENCES `reading_status_master`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`icon_id`) REFERENCES `icon_master`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `book_transaction_user_id_title_unique` ON `book_transaction` (`user_id`,`title`);--> statement-breakpoint
CREATE INDEX `book_transaction_user_id_idx` ON `book_transaction` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `book_transaction_id_user_id_unique` ON `book_transaction` (`id`,`user_id`);--> statement-breakpoint
CREATE TABLE `character_relation_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`work_id` text NOT NULL,
	`character_id` text NOT NULL,
	`target_character_id` text NOT NULL,
	`relation_name` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`work_id`) REFERENCES `work_transaction`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`character_id`,`work_id`) REFERENCES `character_transaction`(`id`,`work_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`target_character_id`,`work_id`) REFERENCES `character_transaction`(`id`,`work_id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "character_relation_not_self" CHECK(character_id <> target_character_id)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `character_relation_transaction_pair_relation_name_unique` ON `character_relation_transaction` (min(`character_id`, `target_character_id`), max(`character_id`, `target_character_id`), `relation_name`);--> statement-breakpoint
CREATE INDEX `character_relation_transaction_work_id_idx` ON `character_relation_transaction` (`work_id`);--> statement-breakpoint
CREATE TABLE `character_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`work_id` text NOT NULL,
	`name` text NOT NULL,
	`age` text,
	`gender_id` integer,
	`occupation` text,
	`characteristic` text,
	`memo` text,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`work_id`) REFERENCES `work_transaction`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gender_id`) REFERENCES `gender_master`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `character_transaction_work_id_name_unique` ON `character_transaction` (`work_id`,`name`);--> statement-breakpoint
CREATE INDEX `character_transaction_work_id_idx` ON `character_transaction` (`work_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `character_transaction_id_work_id_unique` ON `character_transaction` (`id`,`work_id`);--> statement-breakpoint
CREATE TABLE `event_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`work_id` text NOT NULL,
	`occurred_timing` text,
	`content` text NOT NULL,
	`sort_order` integer,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`work_id`) REFERENCES `work_transaction`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `event_transaction_work_id_idx` ON `event_transaction` (`work_id`);--> statement-breakpoint
CREATE TABLE `gender_master` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`label` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `icon_master` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`emoji` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reading_status_master` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`label` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tag_master` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user_master`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tag_master_user_id_name_unique` ON `tag_master` (`user_id`,`name`);--> statement-breakpoint
CREATE INDEX `tag_master_user_id_idx` ON `tag_master` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `tag_master_id_user_id_unique` ON `tag_master` (`id`,`user_id`);--> statement-breakpoint
CREATE TABLE `user_google_login_master` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`google_id` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user_master`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_google_login_master_google_id_unique` ON `user_google_login_master` (`google_id`) WHERE delete_flg = 0;--> statement-breakpoint
CREATE UNIQUE INDEX `user_google_login_master_user_id_unique` ON `user_google_login_master` (`user_id`) WHERE delete_flg = 0;--> statement-breakpoint
CREATE TABLE `user_login_master` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`login_id` text NOT NULL,
	`password_hash` text NOT NULL,
	`salt` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user_master`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_login_master_login_id_unique` ON `user_login_master` (`login_id`) WHERE delete_flg = 0;--> statement-breakpoint
CREATE UNIQUE INDEX `user_login_master_user_id_unique` ON `user_login_master` (`user_id`) WHERE delete_flg = 0;--> statement-breakpoint
CREATE TABLE `user_master` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`birthday` text NOT NULL,
	`last_login_date` text,
	`dark_mode` integer DEFAULT false NOT NULL,
	`theme_color` text DEFAULT 'indigo' NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_master_name_unique` ON `user_master` (`name`) WHERE delete_flg = 0;--> statement-breakpoint
CREATE TABLE `word_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`work_id` text NOT NULL,
	`text` text NOT NULL,
	`memo` text,
	`page` integer,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`work_id`) REFERENCES `work_transaction`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `word_transaction_work_id_text_unique` ON `word_transaction` (`work_id`,`text`);--> statement-breakpoint
CREATE INDEX `word_transaction_work_id_idx` ON `word_transaction` (`work_id`);--> statement-breakpoint
CREATE TABLE `work_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` text NOT NULL,
	`title` text NOT NULL,
	`sort_order` integer,
	`memo` text,
	`icon_id` integer DEFAULT 1 NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`book_id`) REFERENCES `book_transaction`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`icon_id`) REFERENCES `icon_master`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `work_transaction_book_id_title_unique` ON `work_transaction` (`book_id`,`title`);--> statement-breakpoint
CREATE INDEX `work_transaction_book_id_idx` ON `work_transaction` (`book_id`);