import { z } from "zod";
import { type BookDetailType } from "../api/get-book";
import { type UpdateBookRequestBodyType } from "../api/update-book";

// 値の上限（バックエンドの値オブジェクトと同じ値。変えるときは両方を直す）
const TITLE_MAX_LENGTH = 100;
const AUTHOR_NAME_MAX_LENGTH = 100;
const MEMO_MAX_LENGTH = 2000;
export const TAG_NAME_MAX_LENGTH = 30;

// 出版日の年（4桁の数字）
const YEAR_PATTERN = /^\d{4}$/;
// 現在のページ（0以上の整数）
const PAGE_PATTERN = /^\d+$/;

export const UpdateBookFormSchema = z.object({
    title: z.string()
        .refine((title) => title.trim() !== "", "タイトルを入力してください")
        .refine((title) => title.trim().length <= TITLE_MAX_LENGTH, `タイトルは${TITLE_MAX_LENGTH}文字以内で入力してください`),
    iconId: z.number(),
    authorNames: z.array(
        z.object({
            name: z.string()
                .refine((name) => name.trim().length <= AUTHOR_NAME_MAX_LENGTH, `著者名は${AUTHOR_NAME_MAX_LENGTH}文字以内で入力してください`),
        })
    ).refine((authorNames) => {
        // 空欄の行は送信後にバックエンドが省くため、重複の判定から外す
        const names = authorNames.map((author) => author.name.trim()).filter((name) => name !== "");
        return new Set(names).size === names.length;
    }, {
        message: "著者名が重複しています",
    }),
    publishedDate: z.object({
        year: z.string(),
        month: z.string(),
        day: z.string(),
    }).refine((date) => date.year === "" || YEAR_PATTERN.test(date.year), {
        message: "出版年は4桁の数字で入力してください",
    }).refine((date) => date.month === "" || date.year !== "", {
        message: "月を選ぶ場合は年を入力してください",
    }).refine((date) => date.day === "" || date.month !== "", {
        message: "日を選ぶ場合は月を選んでください",
    }),
    currentPage: z.string()
        .refine((page) => page.trim() === "" || PAGE_PATTERN.test(page.trim()), "現在のページは0以上の整数で入力してください"),
    readingStatus: z.string(),
    memo: z.string()
        .max(MEMO_MAX_LENGTH, `メモは${MEMO_MAX_LENGTH}文字以内で入力してください`),
    tags: z.array(
        z.object({
            id: z.string().optional(),
            name: z.string(),
        })
    ),
    // 並び替える作品（削除されていない作品だけ。作品名・アイコンは表示にだけ使う）
    works: z.array(
        z.object({
            workId: z.string(),
            title: z.string(),
            icon: z.string().nullable(),
        })
    ),
});

export type UpdateBookFormType = z.infer<typeof UpdateBookFormSchema>;

/**
 * API の出版日（YYYY / YYYY-MM / YYYY-MM-DD）を、フォームの年・月・日に分ける
 * @param value 出版日（未設定は null）
 * @returns 年（4桁）・月（2桁）・日（2桁）。ない部分は空文字
 */
export function splitPublishedDate(value: string | null): UpdateBookFormType["publishedDate"] {
    const [year = "", month = "", day = ""] = value === null ? [] : value.split("-");
    return { year, month, day };
}

/**
 * 出版日の年・月・日を、API の形式（YYYY / YYYY-MM / YYYY-MM-DD）にする
 * @param date 年（4桁）・月（2桁）・日（2桁）。未入力は空文字
 * @returns 出版日（年が空なら null）
 */
export function composePublishedDate(date: UpdateBookFormType["publishedDate"]): string | null {
    if (date.year === "") {
        return null;
    }
    if (date.month === "") {
        return date.year;
    }
    if (date.day === "") {
        return `${date.year}-${date.month}`;
    }
    return `${date.year}-${date.month}-${date.day}`;
}

/**
 * 書籍詳細を、編集フォームの初期値にする
 * 作品は削除されていないものだけを、取得した並びのまま持つ（削除済みの作品は並び替えの対象外のため）
 * 著者がいない場合は、入力できるよう空の行を1つ置く
 * @param book 書籍詳細
 * @returns フォームの初期値
 */
export function toUpdateBookFormValues(book: BookDetailType): UpdateBookFormType {
    return {
        title: book.title,
        iconId: book.iconId,
        authorNames: book.authors.length > 0 ? book.authors.map((author) => ({ name: author.name })) : [{ name: "" }],
        publishedDate: splitPublishedDate(book.publishedDate),
        currentPage: book.currentPage === null ? "" : String(book.currentPage),
        readingStatus: String(book.readingStatusId),
        memo: book.memo ?? "",
        tags: book.tags.map((tag) => ({ id: tag.id, name: tag.name })),
        works: book.works
            .filter((work) => !work.deleteFlg)
            .map((work) => ({ workId: work.id, title: work.title, icon: work.icon })),
    };
}

/**
 * フォームの値（検証済み）を、更新 API に送る値にする
 * 著者は空欄の行も入力順のまま送る（空欄はバックエンドが省き、エラーの項目名の添字は空欄を省く前の位置になるため）
 * @param values 検証済みのフォームの値
 * @param updatedAt 表示している書籍の更新日時（他の画面での更新を検出するため）
 * @returns 更新 API のリクエストボディ
 */
export function toUpdateBookRequestBody(values: UpdateBookFormType, updatedAt: string): UpdateBookRequestBodyType {
    const currentPage = values.currentPage.trim();
    return {
        title: values.title,
        iconId: values.iconId,
        authorNames: values.authorNames.map((author) => ({ name: author.name })),
        publishedDate: composePublishedDate(values.publishedDate),
        currentPage: currentPage === "" ? null : Number(currentPage),
        readingStatus: Number(values.readingStatus),
        memo: values.memo === "" ? null : values.memo,
        tags: values.tags.map((tag) => (tag.id === undefined ? { name: tag.name } : { id: tag.id, name: tag.name })),
        works: values.works.map((work, index) => ({ id: work.workId, sort: index + 1 })),
        updatedAt,
    };
}
