import { describe, expect, test } from "vitest";
import {
    CreateWorkFormSchema,
    type CreateWorkFormType,
    toCreateWorkRequestBody,
} from "./create-work-request-type";

/**
 * 検証を通る最小のフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<CreateWorkFormType> = {}): CreateWorkFormType {
    return {
        title: "盤上の敵",
        iconId: 1,
        memo: "",
        ...values,
    };
}

/**
 * フォームの値を検証し、エラーメッセージの一覧を返す
 * @param values 上書きする値
 * @returns エラーメッセージの一覧（通過した場合は空）
 */
function getErrorMessages(values: Partial<CreateWorkFormType>): string[] {
    const result = CreateWorkFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("toCreateWorkRequestBody", () => {

    test("メモが未入力の場合、null を送ること", () => {
        expect(toCreateWorkRequestBody(createFormValues())).toEqual({
            title: "盤上の敵",
            iconId: 1,
            memo: null,
        });
    });

    test("メモを入力した場合、そのまま送ること", () => {
        expect(toCreateWorkRequestBody(createFormValues({ memo: "再読" })).memo).toBe("再読");
    });
});

// バックエンドの値オブジェクトと同じ条件であること
describe("CreateWorkFormSchema", () => {

    test("最小の入力の場合、通過すること", () => {
        expect(getErrorMessages({})).toEqual([]);
    });

    test("作品名が空白だけの場合、エラーになること", () => {
        expect(getErrorMessages({ title: "  " })).toEqual(["作品名を入力してください"]);
    });

    test("作品名が101文字の場合、エラーになること", () => {
        expect(getErrorMessages({ title: "あ".repeat(101) })).toEqual(["作品名は100文字以内で入力してください"]);
    });

    test("作品名が前後の空白を除いて100文字の場合、通過すること", () => {
        expect(getErrorMessages({ title: ` ${"あ".repeat(100)} ` })).toEqual([]);
    });

    test("メモが2001文字の場合、エラーになること", () => {
        expect(getErrorMessages({ memo: "あ".repeat(2001) })).toEqual(["メモは2000文字以内で入力してください"]);
    });

    test("メモが前後の空白を除いて2000文字の場合、通過すること", () => {
        expect(getErrorMessages({ memo: ` ${"あ".repeat(2000)} ` })).toEqual([]);
    });
});
