import { Hono } from "hono";
import { UpdateBookUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { BookTitleUniquenessDomainService, IconValidityDomainService, ReadingStatusValidityDomainService } from "../../../../domain";
import { BookTitleUniquenessRepository, IconValidityRepository, ReadingStatusValidityRepository, UpdateBookRepository } from "../../../../infrastructure";
import { authMiddleware, validatorMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";
import { toInputErrorMessage } from "../../error-message";
import { BookIdParamSchema, UpdateBookSchema } from "../../schema";

/**
 * 書籍更新（書籍情報を更新し、書籍に収録された削除されていない作品の表示順を並び替える）
 */
const updateBook = new Hono<AppEnv>().put(
  API_ENDPOINT.BOOKS_ID,
  authMiddleware,
  validatorMiddleware("param", BookIdParamSchema),
  validatorMiddleware("json", UpdateBookSchema),
  async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED);
    }
    const param = c.req.valid("param");
    const body = c.req.valid("json");
    const db = c.get('db');
    const uniquenessService = new BookTitleUniquenessDomainService(new BookTitleUniquenessRepository(db));
    const iconValidityService = new IconValidityDomainService(new IconValidityRepository(db));
    const readingStatusValidityService = new ReadingStatusValidityDomainService(new ReadingStatusValidityRepository(db));
    const usecase = new UpdateBookUsecase(new UpdateBookRepository(db), uniquenessService, iconValidityService, readingStatusValidityService);

    const result = await usecase.execute({ userId: user.userId, bookId: param.bookId, body });

    return result.match(
      (dto) => c.json({ message: "書籍を更新しました。", data: dto.value }, HTTP_STATUS.OK),
      (error) => {
        switch (error.type) {
          case "INVALID_INPUT":
            return c.json({ message: "入力エラー", data: error.errors.map((e) => ({ field: e.field, message: toInputErrorMessage(e.error) })) }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          // 他ユーザーの書籍の存在を推測させないため、存在しない場合と同じ応答にする
          case "NOT_FOUND":
            return c.json({ message: "書籍が見つかりませんでした。" }, HTTP_STATUS.NOT_FOUND);
          case "DUPLICATE_TITLE":
            return c.json({ message: "同名の書籍が既に登録されています。" }, HTTP_STATUS.CONFLICT);
          case "DUPLICATE_DELETED_TITLE":
            return c.json({ message: "同名の書籍が既に登録されています（削除済み）。復元するか、別のタイトルにしてください。" }, HTTP_STATUS.CONFLICT);
          case "INVALID_ICON":
            return c.json({ message: "入力エラー", data: [{ field: "iconId", message: "指定されたアイコンは存在しません。" }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "INVALID_READING_STATUS":
            return c.json({ message: "入力エラー", data: [{ field: "readingStatus", message: "指定された読書状況は存在しません。" }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "CONFLICT_BOOK":
            return c.json({ message: "書籍が他の画面で更新されています。最新の情報を読み込み直してください。" }, HTTP_STATUS.CONFLICT);
          case "WORKS_MISMATCH":
            return c.json({ message: "作品が他の画面で変更されています。最新の情報を読み込み直してください。" }, HTTP_STATUS.CONFLICT);
          case "INVALID_WORKS":
            return c.json({ message: "入力エラー", data: error.errors.map((e) => ({ field: "works", message: toInputErrorMessage(e) })) }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "DUPLICATE_AUTHOR_NAME":
            return c.json({ message: "入力エラー", data: [{ field: "authorNames", message: "著者名が重複しています。" }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "DUPLICATE_TAG":
            return c.json({ message: "入力エラー", data: [{ field: "tags", message: "タグが重複しています。" }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "INVALID_TAG_ID":
            return c.json({ message: "入力エラー", data: [{ field: "tags", message: "指定されたタグは存在しません。" }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "EXISTING_TAG_NAME":
            return c.json({ message: "入力エラー", data: [{ field: "tags", message: `タグ「${error.names.join("」「")}」は既に登録されています。登録済みのタグから選んでください。` }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
          case "DUPLICATE_TAG_NAME":
            return c.json({ message: "入力エラー", data: [{ field: "tags", message: `タグ「${error.names.join("」「")}」が重複しています。` }] }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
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

export { updateBook };
