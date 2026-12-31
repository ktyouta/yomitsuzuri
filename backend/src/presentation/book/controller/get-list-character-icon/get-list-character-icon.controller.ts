import { Hono } from "hono";
import { GetListCharacterIconUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { GetListCharacterIconRepository } from "../../../../infrastructure";
import { authMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";

/**
 * 登場人物アイコン一覧取得
 */
const getListCharacterIcon = new Hono<AppEnv>().get(
  API_ENDPOINT.CHARACTER_ICONS,
  authMiddleware,
  async (c) => {
    const db = c.get('db');
    const repository = new GetListCharacterIconRepository(db);
    const usecase = new GetListCharacterIconUsecase(repository);
    const result = await usecase.execute();

    return c.json({ message: "登場人物アイコン一覧を取得しました。", data: result.value }, HTTP_STATUS.OK);
  }
);

export { getListCharacterIcon };
