import { z } from "zod";
import { type CreateEventRequestBodyType } from "../api/create-event";
import { EVENT_CONTENT_MAX_LENGTH, EVENT_OCCURRED_TIMING_MAX_LENGTH } from "../constants/event-field-limit";

// バックエンドと同じく前後の空白を除いた長さで判定する
export const CreateEventFormSchema = z.object({
    occurredTiming: z.string()
        .refine((occurredTiming) => occurredTiming.trim().length <= EVENT_OCCURRED_TIMING_MAX_LENGTH, `発生タイミングは${EVENT_OCCURRED_TIMING_MAX_LENGTH}文字以内で入力してください`),
    content: z.string()
        .refine((content) => content.trim() !== "", "内容を入力してください")
        .refine((content) => content.trim().length <= EVENT_CONTENT_MAX_LENGTH, `内容は${EVENT_CONTENT_MAX_LENGTH}文字以内で入力してください`),
});

export type CreateEventFormType = z.infer<typeof CreateEventFormSchema>;

/**
 * フォームの値（検証済み）を、出来事追加 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 出来事追加 API のリクエストボディ（未入力の発生タイミングは null）
 */
export function toCreateEventRequestBody(values: CreateEventFormType): CreateEventRequestBodyType {
    return {
        occurredTiming: values.occurredTiming.trim() === "" ? null : values.occurredTiming,
        content: values.content,
    };
}
