import { describe, expect, test } from "vitest";
import {
    composePublishedDate,
    CreateBookFormSchema,
    type CreateBookFormType,
    toCreateBookRequestBody,
} from "./create-book-request-type";

/**
 * 検証を通る最小のフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<CreateBookFormType> = {}): CreateBookFormType {
    return {
        title: "十角館の殺人",
        iconId: 1,
        authorNames: [{ name: "" }],
        publishedDate: { year: "", month: "", day: "" },
        currentPage: "",
        memo: "",
        tags: [],
        ...values,
    };
}

/**
 * フォームの値を検証し、エラーメッセージの一覧を返す
 * @param values 上書きする値
 * @returns エラーメッセージの一覧（通過した場合は空）
 */
function getErrorMessages(values: Partial<CreateBookFormType>): string[] {
    const result = CreateBookFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("composePublishedDate", () => {

    test("すべて空の場合、null を返すこと", () => {
        expect(composePublishedDate({ year: "", month: "", day: "" })).toBeNull();
    });

    test("年だけの場合、YYYY を返すこと", () => {
        expect(composePublishedDate({ year: "1987", month: "", day: "" })).toBe("1987");
    });

    test("年月の場合、YYYY-MM を返すこと", () => {
        expect(composePublishedDate({ year: "1987", month: "09", day: "" })).toBe("1987-09");
    });

    test("年月日の場合、YYYY-MM-DD を返すこと", () => {
        expect(composePublishedDate({ year: "1987", month: "09", day: "05" })).toBe("1987-09-05");
    });
});

describe("toCreateBookRequestBody", () => {

    test("未入力の項目を null にし、著者の空欄の行も入力順のまま送ること", () => {
        const body = toCreateBookRequestBody(createFormValues({
            authorNames: [{ name: "綾辻行人" }, { name: "" }, { name: "有栖川有栖" }],
        }));

        expect(body).toEqual({
            title: "十角館の殺人",
            iconId: 1,
            authorNames: [{ name: "綾辻行人" }, { name: "" }, { name: "有栖川有栖" }],
            publishedDate: null,
            currentPage: null,
            memo: null,
            tags: [],
        });
    });

    test("現在のページを数値にし、出版日・メモをそのまま送ること", () => {
        const body = toCreateBookRequestBody(createFormValues({
            publishedDate: { year: "1987", month: "09", day: "" },
            currentPage: " 120 ",
            memo: "再読",
        }));

        expect(body.publishedDate).toBe("1987-09");
        expect(body.currentPage).toBe(120);
        expect(body.memo).toBe("再読");
    });

    test("既存のタグは ID と名前、新しいタグは名前だけを送ること", () => {
        const body = toCreateBookRequestBody(createFormValues({
            tags: [{ id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" }, { name: "館" }],
        }));

        expect(body.tags).toEqual([{ id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" }, { name: "館" }]);
    });
});

// バックエンドの値オブジェクトと同じ条件であること
describe("CreateBookFormSchema", () => {

    test("最小の入力の場合、通過すること", () => {
        expect(getErrorMessages({})).toEqual([]);
    });

    test("タイトルが空白だけの場合、エラーになること", () => {
        expect(getErrorMessages({ title: "  " })).toEqual(["タイトルを入力してください"]);
    });

    test("タイトルが101文字の場合、エラーになること", () => {
        expect(getErrorMessages({ title: "あ".repeat(101) })).toEqual(["タイトルは100文字以内で入力してください"]);
    });

    test("著者名が101文字の場合、エラーになること", () => {
        expect(getErrorMessages({ authorNames: [{ name: "あ".repeat(101) }] })).toEqual(["著者名は100文字以内で入力してください"]);
    });

    test("著者名が前後の空白を除いて重複する場合、エラーになること", () => {
        expect(getErrorMessages({ authorNames: [{ name: "綾辻行人" }, { name: " 綾辻行人 " }] })).toEqual(["著者名が重複しています"]);
    });

    test("著者の空欄の行が複数ある場合、重複として扱わないこと", () => {
        expect(getErrorMessages({ authorNames: [{ name: "" }, { name: "" }] })).toEqual([]);
    });

    test("出版年が4桁の数字でない場合、エラーになること", () => {
        expect(getErrorMessages({ publishedDate: { year: "987", month: "", day: "" } })).toEqual(["出版年は4桁の数字で入力してください"]);
    });

    test("年がないのに月を選んだ場合、エラーになること", () => {
        expect(getErrorMessages({ publishedDate: { year: "", month: "09", day: "" } })).toEqual(["月を選ぶ場合は年を入力してください"]);
    });

    test("月がないのに日を選んだ場合、エラーになること", () => {
        expect(getErrorMessages({ publishedDate: { year: "1987", month: "", day: "05" } })).toEqual(["日を選ぶ場合は月を選んでください"]);
    });

    test("現在のページが整数でない場合、エラーになること", () => {
        expect(getErrorMessages({ currentPage: "1.5" })).toEqual(["現在のページは0以上の整数で入力してください"]);
    });

    test("現在のページが0の場合、通過すること", () => {
        expect(getErrorMessages({ currentPage: "0" })).toEqual([]);
    });

    test("メモが2001文字の場合、エラーになること", () => {
        expect(getErrorMessages({ memo: "あ".repeat(2001) })).toEqual(["メモは2000文字以内で入力してください"]);
    });
});
