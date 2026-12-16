import { describe, expect, test } from "vitest";
import { EVENT_CONTENT_MAX_LENGTH, EVENT_OCCURRED_TIMING_MAX_LENGTH } from "../constants/event-field-limit";
import {
    CreateEventFormSchema,
    type CreateEventFormType,
    toCreateEventRequestBody,
} from "./create-event-request-type";

/**
 * 検証を通る最小のフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<CreateEventFormType> = {}): CreateEventFormType {
    return {
        occurredTiming: "",
        content: "屋敷に招待状が届く",
        ...values,
    };
}

/**
 * フォームの値を検証し、エラーメッセージの一覧を返す
 * @param values 上書きする値
 * @returns エラーメッセージの一覧（通過した場合は空）
 */
function getErrorMessages(values: Partial<CreateEventFormType>): string[] {
    const result = CreateEventFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("toCreateEventRequestBody", () => {

    test("発生タイミングが未入力の場合、null を送ること", () => {
        expect(toCreateEventRequestBody(createFormValues())).toEqual({
            occurredTiming: null,
            content: "屋敷に招待状が届く",
        });
    });

    test("発生タイミングが空白だけの場合、null を送ること", () => {
        expect(toCreateEventRequestBody(createFormValues({ occurredTiming: " " })).occurredTiming).toBeNull();
    });

    test("発生タイミングを入力した場合、そのまま送ること", () => {
        expect(toCreateEventRequestBody(createFormValues({ occurredTiming: "1日目 夜" })).occurredTiming).toBe("1日目 夜");
    });

    test("内容は改行を含めてそのまま送ること", () => {
        expect(toCreateEventRequestBody(createFormValues({ content: "停電が起きる\n当主が消える" })).content).toBe("停電が起きる\n当主が消える");
    });
});

describe("CreateEventFormSchema", () => {

    test("内容だけ入力した場合、通ること", () => {
        expect(getErrorMessages({})).toEqual([]);
    });

    test("内容が空・空白だけの場合、エラーになること", () => {
        expect(getErrorMessages({ content: "" })).toEqual(["内容を入力してください"]);
        expect(getErrorMessages({ content: " " })).toEqual(["内容を入力してください"]);
    });

    test("内容が上限を超える場合、エラーになること", () => {
        expect(getErrorMessages({ content: "あ".repeat(EVENT_CONTENT_MAX_LENGTH + 1) })).toEqual([`内容は${EVENT_CONTENT_MAX_LENGTH}文字以内で入力してください`]);
    });

    test("内容は前後の空白を除いて上限ちょうどなら通ること", () => {
        expect(getErrorMessages({ content: ` ${"あ".repeat(EVENT_CONTENT_MAX_LENGTH)} ` })).toEqual([]);
    });

    test("発生タイミングが上限を超える場合、エラーになること", () => {
        expect(getErrorMessages({ occurredTiming: "あ".repeat(EVENT_OCCURRED_TIMING_MAX_LENGTH + 1) })).toEqual([`発生タイミングは${EVENT_OCCURRED_TIMING_MAX_LENGTH}文字以内で入力してください`]);
    });

    test("発生タイミングは前後の空白を除いて上限ちょうどなら通ること", () => {
        expect(getErrorMessages({ occurredTiming: ` ${"あ".repeat(EVENT_OCCURRED_TIMING_MAX_LENGTH)} ` })).toEqual([]);
    });
});
