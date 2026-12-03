import { Hono } from "hono";
import { GetListReadingStatusUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { GetListReadingStatusRepository } from "../../../../infrastructure";
import { authMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";

/**
 * 読書状況一覧取得
 */
const getListReadingStatus = new Hono<AppEnv>().get(
  API_ENDPOINT.READING_STATUSES,
  authMiddleware,
  async (c) => {
    const db = c.get('db');
    const repository = new GetListReadingStatusRepository(db);
    const usecase = new GetListReadingStatusUsecase(repository);
    const result = await usecase.execute();

    return c.json({ message: "読書状況一覧を取得しました。", data: result.value }, HTTP_STATUS.OK);
  }
);

export { getListReadingStatus };
