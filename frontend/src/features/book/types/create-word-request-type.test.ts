import { describe, expect, test } from "vitest";
import { WORD_MEMO_MAX_LENGTH, WORD_TEXT_MAX_LENGTH } from "../constants/word-field-limit";
import {
    CreateWordFormSchema,
    type CreateWordFormType,
    toCreateWordRequestBody,
} from "./create-word-request-type";

/**
 * 検証を通る最小のフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<CreateWordFormType> = {}): CreateWordFormType {
    return {
        text: "赤い封筒",
        page: "",
        memo: "",
        ...values,
    };
}

/**
 * フォームの値を検証し、エラーメッセージの一覧を返す
 * @param values 上書きする値
 * @returns エラーメッセージの一覧（通過した場合は空）
 */
function getErrorMessages(values: Partial<CreateWordFormType>): string[] {
    const result = CreateWordFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("toCreateWordRequestBody", () => {

    test("ページ・メモが未入力の場合、null を送ること", () => {
        expect(toCreateWordRequestBody(createFormValues())).toEqual({
            text: "赤い封筒",
            page: null,
            memo: null,
        });
    });

    test("ページ・メモが空白だけの場合、null を送ること", () => {
        const body = toCreateWordRequestBody(createFormValues({ page: " ", memo: " " }));

        expect([body.page, body.memo]).toEqual([null, null]);
    });

    test("ページは前後の空白を除いて数値にして送ること", () => {
        expect(toCreateWordRequestBody(createFormValues({ page: " 42 " })).page).toBe(42);
    });

    test("メモを入力した場合、そのまま送ること", () => {
        expect(toCreateWordRequestBody(createFormValues({ memo: "犯人の手がかり？" })).memo).toBe("犯人の手がかり？");
    });
});

describe("CreateWordFormSchema", () => {

    test("ワードだけ入力した場合、通ること", () => {
        expect(getErrorMessages({})).toEqual([]);
    });

    test("ワードが空・空白だけの場合、エラーになること", () => {
        expect(getErrorMessages({ text: "" })).toEqual(["ワードを入力してください"]);
        expect(getErrorMessages({ text: " " })).toEqual(["ワードを入力してください"]);
    });

    test("ワードが上限を超える場合、エラーになること", () => {
        expect(getErrorMessages({ text: "あ".repeat(WORD_TEXT_MAX_LENGTH + 1) })).toEqual([`ワードは${WORD_TEXT_MAX_LENGTH}文字以内で入力してください`]);
    });

    test("ワードは前後の空白を除いて上限ちょうどなら通ること", () => {
        expect(getErrorMessages({ text: ` ${"あ".repeat(WORD_TEXT_MAX_LENGTH)} ` })).toEqual([]);
    });

    test("メモが上限を超える場合、エラーになること", () => {
        expect(getErrorMessages({ memo: "あ".repeat(WORD_MEMO_MAX_LENGTH + 1) })).toEqual([`メモは${WORD_MEMO_MAX_LENGTH}文字以内で入力してください`]);
    });

    test("メモが上限ちょうどの場合、通ること", () => {
        expect(getErrorMessages({ memo: "あ".repeat(WORD_MEMO_MAX_LENGTH) })).toEqual([]);
    });

    test("ページが1以上の整数の場合、通ること", () => {
        expect(getErrorMessages({ page: "1" })).toEqual([]);
        expect(getErrorMessages({ page: " 42 " })).toEqual([]);
    });

    test.each(["0", "-1", "1.5", "a"])("ページが「%s」の場合、エラーになること", (page) => {
        expect(getErrorMessages({ page })).toEqual(["ページは1以上の整数で入力してください"]);
    });
});
