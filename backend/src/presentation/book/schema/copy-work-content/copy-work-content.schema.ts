import { z } from "zod";

/**
 * 作品の内容コピーリクエストスキーマ
 *
 * コピー先の workId はパスパラメータから取得するためボディには含めない。
 * 型・構造のみを検証する。値の制約（空等）は値オブジェクト、コピーする種類の組み合わせは Usecase で判定する。
 */
export const CopyWorkContentSchema = z.object({
  sourceWorkId: z.string(),
  isCopyCharacter: z.boolean(),
  isCopyCharacterRelation: z.boolean(),
  isCopyWord: z.boolean(),
  isCopyEvent: z.boolean(),
});
