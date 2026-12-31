import { describe, expect, test } from "vitest";
import {
    CreateCharacterFormSchema,
    type CreateCharacterFormType,
    GENDER_UNSELECTED,
    toCreateCharacterRequestBody,
} from "./create-character-request-type";

/**
 * 検証を通る最小のフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<CreateCharacterFormType> = {}): CreateCharacterFormType {
    return {
        name: "山田 太郎",
        iconId: 1,
        age: "",
        genderId: GENDER_UNSELECTED,
        occupation: "",
        characteristic: "",
        memo: "",
        ...values,
    };
}

/**
 * フォームの値を検証し、エラーメッセージの一覧を返す
 * @param values 上書きする値
 * @returns エラーメッセージの一覧（通過した場合は空）
 */
function getErrorMessages(values: Partial<CreateCharacterFormType>): string[] {
    const result = CreateCharacterFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("toCreateCharacterRequestBody", () => {

    test("任意項目が未入力・性別が未選択の場合、null を送ること", () => {
        expect(toCreateCharacterRequestBody(createFormValues())).toEqual({
            name: "山田 太郎",
            iconId: 1,
            age: null,
            genderId: null,
            occupation: null,
            characteristic: null,
            memo: null,
        });
    });

    test("任意項目が空白だけの場合、null を送ること", () => {
        const body = toCreateCharacterRequestBody(createFormValues({
            age: " ",
            occupation: " ",
            characteristic: " ",
            memo: " ",
        }));

        expect([body.age, body.occupation, body.characteristic, body.memo]).toEqual([null, null, null, null]);
    });

    test("任意項目を入力した場合、そのまま送ること", () => {
        const body = toCreateCharacterRequestBody(createFormValues({
            age: "30代",
            occupation: "探偵",
            characteristic: "左利き",
            memo: "依頼人と知り合い？",
        }));

        expect([body.age, body.occupation, body.characteristic, body.memo]).toEqual(["30代", "探偵", "左利き", "依頼人と知り合い？"]);
    });

    test("選んだアイコンの ID を送ること", () => {
        expect(toCreateCharacterRequestBody(createFormValues({ iconId: 3 })).iconId).toBe(3);
    });

    test("性別を選んだ場合、数値の ID を送ること", () => {
        expect(toCreateCharacterRequestBody(createFormValues({ genderId: "2" })).genderId).toBe(2);
    });
});

// バックエンドの値オブジェクトと同じ条件であること
describe("CreateCharacterFormSchema", () => {

    test("最小の入力の場合、通過すること", () => {
        expect(getErrorMessages({})).toEqual([]);
    });

    test("名前が空白だけの場合、エラーになること", () => {
        expect(getErrorMessages({ name: "  " })).toEqual(["名前を入力してください"]);
    });

    test.each([
        { key: "name", label: "名前", max: 100 },
        { key: "age", label: "年齢", max: 20 },
        { key: "occupation", label: "職業", max: 50 },
        { key: "characteristic", label: "特徴", max: 500 },
        { key: "memo", label: "メモ", max: 2000 },
    ])("$label が上限+1文字の場合、エラーになること", ({ key, label, max }) => {
        expect(getErrorMessages({ [key]: "あ".repeat(max + 1) })).toEqual([`${label}は${max}文字以内で入力してください`]);
    });

    test.each([
        { key: "name", label: "名前", max: 100 },
        { key: "age", label: "年齢", max: 20 },
        { key: "occupation", label: "職業", max: 50 },
        { key: "characteristic", label: "特徴", max: 500 },
        { key: "memo", label: "メモ", max: 2000 },
    ])("$label が前後の空白を除いて上限ちょうどの場合、通過すること", ({ key, max }) => {
        expect(getErrorMessages({ [key]: ` ${"あ".repeat(max)} ` })).toEqual([]);
    });
});
