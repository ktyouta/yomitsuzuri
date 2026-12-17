import { describe, expect, test } from "vitest";
import { type EventDetailType } from "../api/get-event";
import {
    toUpdateEventFormValues,
    toUpdateEventRequestBody,
    type UpdateEventFormType,
} from "./update-event-request-type";

/**
 * 出来事詳細を作る
 * @param values 上書きする値
 * @returns 出来事詳細
 */
function createEvent(values: Partial<EventDetailType> = {}): EventDetailType {
    return {
        id: "event-1",
        workId: "work-1",
        workTitle: "夜の訪問者",
        occurredTiming: "3日目の夜",
        content: "屋敷の主人が書斎で倒れているのが見つかる。",
        updatedAt: "2026-12-17T10:00:00.000Z",
        deleteFlg: false,
        ...values,
    };
}

/**
 * フォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<UpdateEventFormType> = {}): UpdateEventFormType {
    return {
        occurredTiming: "",
        content: "屋敷の主人が書斎で倒れているのが見つかる。",
        ...values,
    };
}

describe("toUpdateEventFormValues", () => {

    test("出来事の値を初期値にすること", () => {
        expect(toUpdateEventFormValues(createEvent())).toEqual({
            occurredTiming: "3日目の夜",
            content: "屋敷の主人が書斎で倒れているのが見つかる。",
        });
    });

    test("未設定の発生タイミングは空文字にすること", () => {
        expect(toUpdateEventFormValues(createEvent({ occurredTiming: null }))).toEqual(createFormValues());
    });
});

describe("toUpdateEventRequestBody", () => {

    test("入力された値をそのまま送ること（内容の改行を含む）", () => {
        expect(toUpdateEventRequestBody(createFormValues({ occurredTiming: "1日目 夜", content: "1行目\n2行目" }))).toEqual({
            occurredTiming: "1日目 夜",
            content: "1行目\n2行目",
        });
    });

    test("空白だけの発生タイミングは null にすること", () => {
        expect(toUpdateEventRequestBody(createFormValues({ occurredTiming: "　" })).occurredTiming).toBeNull();
    });
});
