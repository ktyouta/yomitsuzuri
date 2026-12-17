import { type UpdateEventOrderRequestBodyType } from "../api/update-event-order";

// 時系列順の先頭の値（API は 1 以上の整数を受け付ける）
const FIRST_SORT_ORDER = 1;

/**
 * 画面の並び（上から順の出来事 ID）を、出来事の並び順更新 API に送る値にする
 * @param eventIds 並び替えた後の、削除されていない出来事の ID（上から順）
 * @returns 出来事の並び順更新 API のリクエストボディ（上から 1, 2, 3… の時系列順）
 */
export function toUpdateEventOrderRequestBody(eventIds: string[]): UpdateEventOrderRequestBodyType {
    return {
        events: eventIds.map((id, index) => ({ id, sortOrder: index + FIRST_SORT_ORDER })),
    };
}
