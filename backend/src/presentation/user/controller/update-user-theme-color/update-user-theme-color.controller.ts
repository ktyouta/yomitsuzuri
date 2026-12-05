import { Hono } from "hono";
import { UpdateUserThemeColorUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { UpdateUserThemeColorRepository } from "../../../../infrastructure";
import { authMiddleware, userOperationGuardMiddleware, validatorMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";
import { toInputErrorMessage } from "../../error-message";
import { UpdateUserThemeColorSchema } from "../../schema";

const updateUserThemeColor = new Hono<AppEnv>().patch(
    API_ENDPOINT.USER_THEME_COLOR,
    userOperationGuardMiddleware,
    authMiddleware,
    validatorMiddleware("json", UpdateUserThemeColorSchema),
    async (c) => {
        const user = c.get("user");
        if (!user) {
            return c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED);
        }
        const body = c.req.valid("json");
        const db = c.get('db');
        const repository = new UpdateUserThemeColorRepository(db);
        const usecase = new UpdateUserThemeColorUsecase(repository);

        const result = await usecase.execute({ userId: user.userId, themeColor: body.themeColor });

        return result.match(
            (dto) => c.json({ message: "テーマカラーを更新しました。", data: dto.value }, HTTP_STATUS.OK),
            (error) => {
                switch (error.type) {
                    case "INVALID_INPUT":
                        return c.json({ message: "入力エラー", data: error.errors.map((e) => ({ field: e.field, message: toInputErrorMessage(e.error) })) }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
                    case "NOT_FOUND":
                        return c.json({ message: "ユーザーが見つかりません。" }, HTTP_STATUS.NOT_FOUND);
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

export { updateUserThemeColor };
