import { z } from "zod";
import { type CreateWorkRequestBodyType } from "../api/create-work";
import { WORK_MEMO_MAX_LENGTH, WORK_TITLE_MAX_LENGTH } from "../constants/work-field-limit";

// 作品名・メモは、バックエンドと同じく前後の空白を除いた長さで判定する
export const CreateWorkFormSchema = z.object({
    title: z.string()
        .refine((title) => title.trim() !== "", "作品名を入力してください")
        .refine((title) => title.trim().length <= WORK_TITLE_MAX_LENGTH, `作品名は${WORK_TITLE_MAX_LENGTH}文字以内で入力してください`),
    iconId: z.number(),
    memo: z.string()
        .refine((memo) => memo.trim().length <= WORK_MEMO_MAX_LENGTH, `メモは${WORK_MEMO_MAX_LENGTH}文字以内で入力してください`),
});

export type CreateWorkFormType = z.infer<typeof CreateWorkFormSchema>;

/**
 * フォームの値（検証済み）を、作品追加 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 作品追加 API のリクエストボディ（メモが未入力なら null）
 */
export function toCreateWorkRequestBody(values: CreateWorkFormType): CreateWorkRequestBodyType {
    return {
        title: values.title,
        iconId: values.iconId,
        memo: values.memo === "" ? null : values.memo,
    };
}
