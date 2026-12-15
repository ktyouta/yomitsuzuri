import { type WordDetailType } from "../api/get-word";
import { type UpdateWordRequestBodyType } from "../api/update-word";
import { type CreateWordFormType } from "./create-word-request-type";

// 編集のフォームは追加と同じ項目・検証のため、追加のスキーマとフォームの型を使う（検証が分かれたら分ける）
export { CreateWordFormSchema as UpdateWordFormSchema } from "./create-word-request-type";
export type UpdateWordFormType = CreateWordFormType;

/**
 * 気になるワード詳細を、編集フォームの初期値にする
 * @param word 気になるワード詳細
 * @returns フォームの初期値（ページは文字列にする。未設定のページ・メモは空文字）
 */
export function toUpdateWordFormValues(word: WordDetailType): UpdateWordFormType {
    return {
        text: word.text,
        // 入力欄の値は文字列のため、文字列にする
        page: word.page === null ? "" : String(word.page),
        memo: word.memo ?? "",
    };
}

/**
 * フォームの値（検証済み）を、気になるワード更新 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 気になるワード更新 API のリクエストボディ（未入力のページ・メモは null。ページは数値にする）
 */
export function toUpdateWordRequestBody(values: UpdateWordFormType): UpdateWordRequestBodyType {
    const page = values.page.trim();
    return {
        text: values.text,
        page: page === "" ? null : Number(page),
        memo: values.memo.trim() === "" ? null : values.memo,
    };
}
