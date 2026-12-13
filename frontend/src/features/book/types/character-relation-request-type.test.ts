import { describe, expect, test } from "vitest";
import {
    CHARACTER_UNSELECTED,
    CharacterRelationFormSchema,
    type CharacterRelationFormType,
    toCharacterRelationRequestBody,
} from "./character-relation-request-type";

/**
 * 検証を通るフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<CharacterRelationFormType> = {}): CharacterRelationFormType {
    return {
        characterId: "character-1",
        targetCharacterId: "character-2",
        relationName: "兄",
        ...values,
    };
}

/**
 * フォームの値を検証し、エラーメッセージの一覧を返す
 * @param values 上書きする値
 * @returns エラーメッセージの一覧（通過した場合は空）
 */
function getErrorMessages(values: Partial<CharacterRelationFormType>): string[] {
    const result = CharacterRelationFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("CharacterRelationFormSchema", () => {

    test("人物・相手を選び、関係を入力していれば通ること", () => {
        expect(getErrorMessages({})).toEqual([]);
    });

    test("人物が未選択ならエラーになること", () => {
        expect(getErrorMessages({ characterId: CHARACTER_UNSELECTED })).toEqual(["人物を選択してください"]);
    });

    test("相手が未選択ならエラーになること", () => {
        expect(getErrorMessages({ targetCharacterId: CHARACTER_UNSELECTED })).toEqual(["相手を選択してください"]);
    });

    test("人物と相手が同じならエラーになること", () => {
        expect(getErrorMessages({ targetCharacterId: "character-1" })).toEqual(["人物と相手には、別の人物を選択してください"]);
    });

    test("関係が空白だけならエラーになること", () => {
        expect(getErrorMessages({ relationName: "　" })).toEqual(["関係を入力してください"]);
    });

    test("関係は前後の空白を除いて50文字まで通り、51文字でエラーになること", () => {
        expect(getErrorMessages({ relationName: ` ${"あ".repeat(50)} ` })).toEqual([]);
        expect(getErrorMessages({ relationName: "あ".repeat(51) })).toEqual(["関係は50文字以内で入力してください"]);
    });
});

describe("toCharacterRelationRequestBody", () => {

    test("人物・相手・関係をそのまま送ること", () => {
        expect(toCharacterRelationRequestBody(createFormValues())).toEqual({
            characterId: "character-1",
            targetCharacterId: "character-2",
            relationName: "兄",
        });
    });
});
