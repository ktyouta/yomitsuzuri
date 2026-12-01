import { Hono } from "hono";
import { GetListDeletedBookTagUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { GetListDeletedBookTagRepository } from "../../../../infrastructure";
import { authMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";

/**
 * 削除済みの書籍のタグ一覧取得
 */
const getListDeletedBookTag = new Hono<AppEnv>().get(
  API_ENDPOINT.DELETED_BOOK_TAGS,
  authMiddleware,
  async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED);
    }
    const db = c.get('db');
    const repository = new GetListDeletedBookTagRepository(db);
    const usecase = new GetListDeletedBookTagUsecase(repository);
    const result = await usecase.execute({ userId: user.userId });

    return c.json({ message: "タグを取得しました。", data: result.value }, HTTP_STATUS.OK)
  }
);

export { getListDeletedBookTag };
