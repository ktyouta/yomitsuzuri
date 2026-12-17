import { type EventDetailType } from "../api/get-event";
import { type UpdateEventRequestBodyType } from "../api/update-event";
import { type CreateEventFormType } from "./create-event-request-type";

// 編集のフォームは追加と同じ項目・検証のため、追加のスキーマとフォームの型を使う（検証が分かれたら分ける）
export { CreateEventFormSchema as UpdateEventFormSchema } from "./create-event-request-type";
export type UpdateEventFormType = CreateEventFormType;

/**
 * 出来事詳細を、編集フォームの初期値にする
 * @param event 出来事詳細
 * @returns フォームの初期値（未設定の発生タイミングは空文字）
 */
export function toUpdateEventFormValues(event: EventDetailType): UpdateEventFormType {
    return {
        occurredTiming: event.occurredTiming ?? "",
        content: event.content,
    };
}

/**
 * フォームの値（検証済み）を、出来事更新 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 出来事更新 API のリクエストボディ（未入力の発生タイミングは null）
 */
export function toUpdateEventRequestBody(values: UpdateEventFormType): UpdateEventRequestBodyType {
    return {
        occurredTiming: values.occurredTiming.trim() === "" ? null : values.occurredTiming,
        content: values.content,
    };
}
