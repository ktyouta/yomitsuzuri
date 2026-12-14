import { z } from "zod";
import { type CreateWordRequestBodyType } from "../api/create-word";
import { WORD_MEMO_MAX_LENGTH, WORD_PAGE_MIN_VALUE, WORD_TEXT_MAX_LENGTH } from "../constants/word-field-limit";

// ページとして受け付ける形（符号・小数点を含まない数字の並び）
const PAGE_PATTERN = /^\d+$/;

export const CreateWordFormSchema = z.object({
    text: z.string()
        .refine((text) => text.trim() !== "", "ワードを入力してください")
        .refine((text) => text.trim().length <= WORD_TEXT_MAX_LENGTH, `ワードは${WORD_TEXT_MAX_LENGTH}文字以内で入力してください`),
    // 入力欄の値は文字列のため、文字列のまま検証し、送るときに数値にする
    page: z.string()
        .refine(
            (page) => page.trim() === "" || (PAGE_PATTERN.test(page.trim()) && Number(page.trim()) >= WORD_PAGE_MIN_VALUE),
            `ページは${WORD_PAGE_MIN_VALUE}以上の整数で入力してください`,
        ),
    // バックエンドと同じく前後の空白を除いた長さで判定する
    memo: z.string()
        .refine((memo) => memo.trim().length <= WORD_MEMO_MAX_LENGTH, `メモは${WORD_MEMO_MAX_LENGTH}文字以内で入力してください`),
});

export type CreateWordFormType = z.infer<typeof CreateWordFormSchema>;

/**
 * フォームの値（検証済み）を、気になるワード追加 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 気になるワード追加 API のリクエストボディ（未入力のページ・メモは null）
 */
export function toCreateWordRequestBody(values: CreateWordFormType): CreateWordRequestBodyType {
    const page = values.page.trim();
    return {
        text: values.text,
        page: page === "" ? null : Number(page),
        memo: values.memo.trim() === "" ? null : values.memo,
    };
}
