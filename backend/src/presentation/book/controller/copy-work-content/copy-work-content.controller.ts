import { Hono } from "hono";
import { CopyWorkContentUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { CopyWorkContentRepository } from "../../../../infrastructure";
import { authMiddleware, validatorMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";
import { toInputErrorMessage } from "../../error-message";
import { CopyWorkContentSchema, WorkIdParamSchema } from "../../schema";

/**
 * 作品の内容コピー（別の作品の登場人物・人物関係・気になるワード・出来事のうち、指定した種類を追加する）
 */
const copyWorkContent = new Hono<AppEnv>().post(
  API_ENDPOINT.WORKS_ID_CONTENT_COPY,
  authMiddleware,
  validatorMiddleware("param", WorkIdParamSchema),
  validatorMiddleware("json", CopyWorkContentSchema),
  async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED);
    }
    const param = c.req.valid("param");
    const body = c.req.valid("json");
    const db = c.get('db');
    const usecase = new CopyWorkContentUsecase(new CopyWorkContentRepository(db));
    const result = await usecase.execute({ userId: user.userId, workId: param.workId, body });

    return result.match(
      (dto) => c.json({ message: "作品の内容をコピーしました。", data: dto.value }, HTTP_STATUS.CREATED),
      (error) => {
        switch (error.type) {
          case "INVALID_INPUT":
            return c.json({ message: "入力エラー", data: error.errors.map((e) => ({ field: e.field, message: toInputErrorMessage(e.error) })) }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          // 特定の項目の誤りではないため、明細は空にする（省くと、ほかの 422 の明細も応答の型に現れなくなる）
          case "NO_COPY_TARGET":
            return c.json({ message: "コピーする内容を1つ以上選択してください。", data: [] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "CHARACTER_COPY_REQUIRED":
            return c.json({ message: "入力エラー", data: [{ field: "isCopyCharacter", message: "人物関係をコピーする場合は、登場人物も選択してください。" }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "SAME_SOURCE_WORK":
            return c.json({ message: "入力エラー", data: [{ field: "sourceWorkId", message: "コピー元には別の作品を指定してください。" }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          // 他ユーザーの書籍の作品の存在を推測させないため、存在しない場合と同じ応答にする
          case "NOT_FOUND":
            return c.json({ message: "作品が見つかりませんでした。" }, HTTP_STATUS.NOT_FOUND);
          case "NOT_FOUND_SOURCE_WORK":
            return c.json({ message: "コピー元の作品が見つかりませんでした。" }, HTTP_STATUS.NOT_FOUND);
          default: {
            // 全てのエラー種別を網羅していることを型で保証する
            error satisfies never;
            return c.json({ message: "サーバーエラー" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
          }
        }
      },
    );
  }
);

export { copyWorkContent };
