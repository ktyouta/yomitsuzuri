import { err, ok, type Result } from "neverthrow";

/**
 * コピー元の作品一覧のページング条件の生成失敗
 */
export type ContentCopySourceListPaginationError = { type: "CONTENT_COPY_SOURCE_LIST_PAGE_INVALID"; min: number };

/**
 * コピー元の作品一覧のページング条件
 */
export class ContentCopySourceListPagination {

    static readonly MIN_PAGE = 1;
    private readonly _value: number;

    /**
     * @param page ページ番号（1始まり）
     */
    private constructor(page: number) {
        this._value = page;
    }

    get value() {
        return this._value;
    }

    /**
     * 1ページ目（検索条件のページ番号が不正な場合の既定値）
     */
    static readonly FIRST = new ContentCopySourceListPagination(ContentCopySourceListPagination.MIN_PAGE);

    /**
     * 外部からの入力値から生成する
     * @param page ページ番号（1始まり）
     * @returns 成功時はページング条件、MIN_PAGE 以上の整数でない場合（NaN を含む）はその内容を持つ Result
     */
    static create(page: number): Result<ContentCopySourceListPagination, ContentCopySourceListPaginationError> {
        if (!Number.isInteger(page) || page < ContentCopySourceListPagination.MIN_PAGE) {
            return err({ type: "CONTENT_COPY_SOURCE_LIST_PAGE_INVALID", min: ContentCopySourceListPagination.MIN_PAGE });
        }

        return ok(new ContentCopySourceListPagination(page));
    }
}
