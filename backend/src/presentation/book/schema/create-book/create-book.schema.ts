import { z } from "zod";

const CreateAuthorSchema = z.object({
  name: z.string(),
});

const CreateTagSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
});

/**
 * 書籍作成リクエストスキーマ
 *
 * userId は認証情報から取得するためボディには含めない。
 * 型・構造のみを検証する。値の制約（文字数・形式等）はドメイン（値オブジェクト）で判定する。
 */
export const CreateBookSchema = z.object({
  title: z.string(),
  publishedDate: z.string().nullish(),
  currentPage: z.number().nullish(),
  memo: z.string().nullish(),
  iconId: z.number(),
  authorNames: z.array(CreateAuthorSchema),
  tags: z.array(CreateTagSchema),
});