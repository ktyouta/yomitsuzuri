import { z } from "zod";
import { type CreateBookRequestBodyType } from "../api/create-book";

// 値の上限（バックエンドの値オブジェクトと同じ値。変えるときは両方を直す）
const TITLE_MAX_LENGTH = 100;
const AUTHOR_NAME_MAX_LENGTH = 100;
const MEMO_MAX_LENGTH = 2000;
export const TAG_NAME_MAX_LENGTH = 30;

// 出版日の年（4桁の数字）
const YEAR_PATTERN = /^\d{4}$/;
// 現在のページ（0以上の整数）
const PAGE_PATTERN = /^\d+$/;

export const CreateBookFormSchema = z.object({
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
    memo: z.string()
        .max(MEMO_MAX_LENGTH, `メモは${MEMO_MAX_LENGTH}文字以内で入力してください`),
    tags: z.array(
        z.object({
            id: z.string().optional(),
            name: z.string(),
        })
    ),
});

export type CreateBookFormType = z.infer<typeof CreateBookFormSchema>;

/**
 * 出版日の年・月・日を、API の形式（YYYY / YYYY-MM / YYYY-MM-DD）にする
 * @param date 年（4桁）・月（2桁）・日（2桁）。未入力は空文字
 * @returns 出版日（年が空なら null）
 */
export function composePublishedDate(date: CreateBookFormType["publishedDate"]): string | null {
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
 * フォームの値（検証済み）を、登録 API に送る値にする
 * 著者は空欄の行も入力順のまま送る（空欄はバックエンドが省き、エラーの項目名の添字は空欄を省く前の位置になるため）
 * @param values 検証済みのフォームの値
 * @returns 登録 API のリクエストボディ
 */
export function toCreateBookRequestBody(values: CreateBookFormType): CreateBookRequestBodyType {
    const currentPage = values.currentPage.trim();
    return {
        title: values.title,
        iconId: values.iconId,
        authorNames: values.authorNames.map((author) => ({ name: author.name })),
        publishedDate: composePublishedDate(values.publishedDate),
        currentPage: currentPage === "" ? null : Number(currentPage),
        memo: values.memo === "" ? null : values.memo,
        tags: values.tags.map((tag) => (tag.id === undefined ? { name: tag.name } : { id: tag.id, name: tag.name })),
    };
}
