import { z } from "zod";
import { type WorkDetailType } from "../api/get-work";
import { type UpdateWorkRequestBodyType } from "../api/update-work";
import { WORK_MEMO_MAX_LENGTH, WORK_TITLE_MAX_LENGTH } from "../constants/work-field-limit";

// 作品名・メモは、バックエンドと同じく前後の空白を除いた長さで判定する
export const UpdateWorkFormSchema = z.object({
    title: z.string()
        .refine((title) => title.trim() !== "", "作品名を入力してください")
        .refine((title) => title.trim().length <= WORK_TITLE_MAX_LENGTH, `作品名は${WORK_TITLE_MAX_LENGTH}文字以内で入力してください`),
    iconId: z.number(),
    memo: z.string()
        .refine((memo) => memo.trim().length <= WORK_MEMO_MAX_LENGTH, `メモは${WORK_MEMO_MAX_LENGTH}文字以内で入力してください`),
});

export type UpdateWorkFormType = z.infer<typeof UpdateWorkFormSchema>;

/**
 * 作品詳細を、編集フォームの初期値にする
 * @param work 作品詳細
 * @returns フォームの初期値（メモが未設定なら空文字）
 */
export function toUpdateWorkFormValues(work: WorkDetailType): UpdateWorkFormType {
    return {
        title: work.title,
        iconId: work.iconId,
        memo: work.memo ?? "",
    };
}

/**
 * フォームの値（検証済み）を、作品更新 API に送る値にする
 * @param values 検証済みのフォームの値
 * @param updatedAt 表示している作品の更新日時（他の画面での更新を検出するため）
 * @returns 作品更新 API のリクエストボディ（メモが未入力なら null）
 */
export function toUpdateWorkRequestBody(values: UpdateWorkFormType, updatedAt: string): UpdateWorkRequestBodyType {
    return {
        title: values.title,
        iconId: values.iconId,
        memo: values.memo === "" ? null : values.memo,
        updatedAt,
    };
}
