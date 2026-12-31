import { describe, expect, test } from "vitest";
import { type CharacterDetailType } from "../api/get-character";
import { GENDER_UNSELECTED } from "./create-character-request-type";
import {
    toUpdateCharacterFormValues,
    toUpdateCharacterRequestBody,
    type UpdateCharacterFormType,
} from "./update-character-request-type";

/**
 * 登場人物詳細を作る
 * @param values 上書きする値
 * @returns 登場人物詳細
 */
function createCharacter(values: Partial<CharacterDetailType> = {}): CharacterDetailType {
    return {
        id: "character-1",
        workId: "work-1",
        workTitle: "夜の訪問者",
        name: "山田 太郎",
        iconId: 2,
        icon: "👨‍💼",
        age: "30代",
        genderId: 1,
        genderLabel: "男性",
        occupation: "探偵",
        characteristic: "左利き",
        memo: "依頼人と知り合い？",
        updatedAt: "2026-12-12T10:00:00.000Z",
        deleteFlg: false,
        relations: [],
        ...values,
    };
}

/**
 * フォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<UpdateCharacterFormType> = {}): UpdateCharacterFormType {
    return {
        name: "山田 太郎",
        iconId: 2,
        age: "",
        genderId: GENDER_UNSELECTED,
        occupation: "",
        characteristic: "",
        memo: "",
        ...values,
    };
}

describe("toUpdateCharacterFormValues", () => {

    test("登場人物の値を初期値にし、性別 ID は文字列にすること", () => {
        expect(toUpdateCharacterFormValues(createCharacter())).toEqual({
            name: "山田 太郎",
            iconId: 2,
            age: "30代",
            genderId: "1",
            occupation: "探偵",
            characteristic: "左利き",
            memo: "依頼人と知り合い？",
        });
    });

    test("未設定の任意項目は空文字、未設定の性別は未選択にすること", () => {
        const character = createCharacter({ age: null, genderId: null, genderLabel: null, occupation: null, characteristic: null, memo: null });
        expect(toUpdateCharacterFormValues(character)).toEqual(createFormValues());
    });

    test("性別のマスタが削除済み（表示名が null）の場合は未選択にすること", () => {
        const character = createCharacter({ genderId: 9, genderLabel: null });
        expect(toUpdateCharacterFormValues(character).genderId).toBe(GENDER_UNSELECTED);
    });
});

describe("toUpdateCharacterRequestBody", () => {

    test("入力された値を送り、性別 ID は数値にすること", () => {
        const values = createFormValues({ age: "30代", genderId: "2", occupation: "探偵", characteristic: "左利き", memo: "メモ" });
        expect(toUpdateCharacterRequestBody(values)).toEqual({
            name: "山田 太郎",
            iconId: 2,
            age: "30代",
            genderId: 2,
            occupation: "探偵",
            characteristic: "左利き",
            memo: "メモ",
        });
    });

    test("空白だけの任意項目と、未選択の性別は null にすること", () => {
        const values = createFormValues({ age: " ", occupation: "　", characteristic: "\n", memo: "" });
        expect(toUpdateCharacterRequestBody(values)).toEqual({
            name: "山田 太郎",
            iconId: 2,
            age: null,
            genderId: null,
            occupation: null,
            characteristic: null,
            memo: null,
        });
    });
});
