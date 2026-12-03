import { Hono } from "hono";
import { GetListGenderUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { GetListGenderRepository } from "../../../../infrastructure";
import { authMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";

/**
 * 性別一覧取得
 */
const getListGender = new Hono<AppEnv>().get(
  API_ENDPOINT.GENDERS,
  authMiddleware,
  async (c) => {
    const db = c.get('db');
    const repository = new GetListGenderRepository(db);
    const usecase = new GetListGenderUsecase(repository);
    const result = await usecase.execute();

    return c.json({ message: "性別一覧を取得しました。", data: result.value }, HTTP_STATUS.OK);
  }
);

export { getListGender };
