import { describe, expect, test } from "vitest";
import { type WordDetailType } from "../api/get-word";
import {
    toUpdateWordFormValues,
    toUpdateWordRequestBody,
    type UpdateWordFormType,
} from "./update-word-request-type";

/**
 * 気になるワード詳細を作る
 * @param values 上書きする値
 * @returns 気になるワード詳細
 */
function createWord(values: Partial<WordDetailType> = {}): WordDetailType {
    return {
        id: "word-1",
        workId: "work-1",
        workTitle: "夜の訪問者",
        text: "赤い封筒",
        memo: "犯人の手がかり？",
        page: 42,
        updatedAt: "2026-12-14T10:00:00.000Z",
        deleteFlg: false,
        ...values,
    };
}

/**
 * フォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<UpdateWordFormType> = {}): UpdateWordFormType {
    return {
        text: "赤い封筒",
        page: "",
        memo: "",
        ...values,
    };
}

describe("toUpdateWordFormValues", () => {

    test("ワードの値を初期値にし、ページは文字列にすること", () => {
        expect(toUpdateWordFormValues(createWord())).toEqual({
            text: "赤い封筒",
            page: "42",
            memo: "犯人の手がかり？",
        });
    });

    test("未設定のページ・メモは空文字にすること", () => {
        expect(toUpdateWordFormValues(createWord({ page: null, memo: null }))).toEqual(createFormValues());
    });
});

describe("toUpdateWordRequestBody", () => {

    test("入力された値を送り、ページは前後の空白を除いて数値にすること", () => {
        expect(toUpdateWordRequestBody(createFormValues({ page: " 42 ", memo: "メモ" }))).toEqual({
            text: "赤い封筒",
            page: 42,
            memo: "メモ",
        });
    });

    test("空白だけのページ・メモは null にすること", () => {
        expect(toUpdateWordRequestBody(createFormValues({ page: " ", memo: "　" }))).toEqual({
            text: "赤い封筒",
            page: null,
            memo: null,
        });
    });
});
