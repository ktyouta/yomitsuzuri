import { Hono } from "hono";
import { GetListIconUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { GetListIconRepository } from "../../../../infrastructure";
import { authMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";

/**
 * アイコン一覧取得
 */
const getListIcon = new Hono<AppEnv>().get(
  API_ENDPOINT.ICONS,
  authMiddleware,
  async (c) => {
    const db = c.get('db');
    const repository = new GetListIconRepository(db);
    const usecase = new GetListIconUsecase(repository);
    const result = await usecase.execute();

    return c.json({ message: "アイコン一覧を取得しました。", data: result.value }, HTTP_STATUS.OK);
  }
);

export { getListIcon };
