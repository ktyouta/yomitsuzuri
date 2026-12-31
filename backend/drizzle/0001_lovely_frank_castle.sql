-- character_transaction に icon_id を追加する。
-- 外部キー付きで既定値が NULL でない列は、行のあるテーブルに ADD COLUMN できないため、生成された ALTER TABLE をテーブルの作り直しに書き換えている。
-- 1. 登場人物アイコンマスタを作り、既定値の参照先（id=1）を登録する
CREATE TABLE `character_icon_master` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`emoji` text NOT NULL,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `character_icon_master` (`id`, `emoji`, `created_at`, `updated_at`) VALUES (1, '👤', '2026-12-31T00:00:00.000Z', '2026-12-31T00:00:00.000Z');--> statement-breakpoint

-- 2. 登場人物を参照している人物関係を退避して空にする（行が残っていると character_transaction の DROP が外部キー違反で失敗する）
CREATE TABLE `__bak_character_relation_transaction` AS SELECT * FROM `character_relation_transaction`;--> statement-breakpoint
DELETE FROM `character_relation_transaction`;--> statement-breakpoint

-- 3. icon_id を持つ新しいテーブルに全行をコピーし、置き換える（既存の登場人物の icon_id は既定値の 1 になる）
CREATE TABLE `__new_character_transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`work_id` text NOT NULL,
	`name` text NOT NULL,
	`age` text,
	`icon_id` integer DEFAULT 1 NOT NULL,
	`gender_id` integer,
	`occupation` text,
	`characteristic` text,
	`memo` text,
	`delete_flg` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`work_id`) REFERENCES `work_transaction`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`icon_id`) REFERENCES `character_icon_master`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`gender_id`) REFERENCES `gender_master`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_character_transaction` (`id`, `work_id`, `name`, `age`, `gender_id`, `occupation`, `characteristic`, `memo`, `delete_flg`, `created_at`, `updated_at`) SELECT `id`, `work_id`, `name`, `age`, `gender_id`, `occupation`, `characteristic`, `memo`, `delete_flg`, `created_at`, `updated_at` FROM `character_transaction`;--> statement-breakpoint
DROP TABLE `character_transaction`;--> statement-breakpoint
ALTER TABLE `__new_character_transaction` RENAME TO `character_transaction`;--> statement-breakpoint
CREATE UNIQUE INDEX `character_transaction_work_id_name_unique` ON `character_transaction` (`work_id`,`name`);--> statement-breakpoint
CREATE INDEX `character_transaction_work_id_idx` ON `character_transaction` (`work_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `character_transaction_id_work_id_unique` ON `character_transaction` (`id`,`work_id`);--> statement-breakpoint

-- 4. 人物関係を戻し、退避用テーブルを削除する
INSERT INTO `character_relation_transaction` SELECT * FROM `__bak_character_relation_transaction`;--> statement-breakpoint
DROP TABLE `__bak_character_relation_transaction`;
