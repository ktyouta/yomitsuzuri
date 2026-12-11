import { describe, expect, test } from "vitest";
import { type WorkDetailType } from "../api/get-work";
import {
    toUpdateWorkFormValues,
    toUpdateWorkRequestBody,
    UpdateWorkFormSchema,
    type UpdateWorkFormType,
} from "./update-work-request-type";

// 表示している作品の更新日時
const UPDATED_AT = "2026-12-11T10:00:00.000Z";

/**
 * 作品詳細を作る
 * @param values 上書きする値
 * @returns 作品詳細
 */
function createWork(values: Partial<WorkDetailType> = {}): WorkDetailType {
    return {
        id: "work-1",
        bookId: "book-1",
        bookTitle: "どんどん橋、落ちた",
        title: "ぼうぼう森、燃えた",
        memo: "再読",
        iconId: 2,
        icon: "📗",
        updatedAt: UPDATED_AT,
        deleteFlg: false,
        ...values,
    };
}

/**
 * 検証を通る最小のフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<UpdateWorkFormType> = {}): UpdateWorkFormType {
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
function getErrorMessages(values: Partial<UpdateWorkFormType>): string[] {
    const result = UpdateWorkFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("toUpdateWorkFormValues", () => {

    test("作品名・アイコン ID・メモを初期値にすること", () => {
        expect(toUpdateWorkFormValues(createWork())).toEqual({
            title: "ぼうぼう森、燃えた",
            iconId: 2,
            memo: "再読",
        });
    });

    test("メモが未設定の場合、空文字にすること", () => {
        expect(toUpdateWorkFormValues(createWork({ memo: null })).memo).toBe("");
    });
});

describe("toUpdateWorkRequestBody", () => {

    test("メモが未入力の場合、null を送ること", () => {
        expect(toUpdateWorkRequestBody(createFormValues(), UPDATED_AT)).toEqual({
            title: "盤上の敵",
            iconId: 1,
            memo: null,
            updatedAt: UPDATED_AT,
        });
    });

    test("メモを入力した場合、そのまま送ること", () => {
        expect(toUpdateWorkRequestBody(createFormValues({ memo: "再読" }), UPDATED_AT).memo).toBe("再読");
    });
});

// バックエンドの値オブジェクトと同じ条件であること
describe("UpdateWorkFormSchema", () => {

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
