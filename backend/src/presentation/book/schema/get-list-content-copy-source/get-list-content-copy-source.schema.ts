import { z } from "zod";
import { ContentCopySourceListPagination } from "../../../../domain";

/**
 * コピー元の作品一覧取得クエリスキーマ
 *
 * クエリは文字列で届くため、数値への変換と省略時の既定値のみを行う。
 * ページ番号として正しいか（数値に変換できない値を含む）は値オブジェクト（ContentCopySourceListPagination）で判定し、不正な値は Usecase で1ページ目として扱う。
 */
export const GetListContentCopySourceQuerySchema = z.object({
  keyword: z.string().optional(),
  page: z.string().default(String(ContentCopySourceListPagination.MIN_PAGE)).transform(Number),
});
