import { Hono } from "hono";
import { GetListBookTagUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { GetListBookTagRepository } from "../../../../infrastructure";
import { authMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";

/**
 * 削除されていない書籍のタグ一覧取得
 */
const getListBookTag = new Hono<AppEnv>().get(
  API_ENDPOINT.BOOK_TAGS,
  authMiddleware,
  async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED);
    }
    const db = c.get('db');
    const repository = new GetListBookTagRepository(db);
    const usecase = new GetListBookTagUsecase(repository);
    const result = await usecase.execute({ userId: user.userId });

    return c.json({ message: "タグを取得しました。", data: result.value }, HTTP_STATUS.OK)
  }
);

export { getListBookTag };
