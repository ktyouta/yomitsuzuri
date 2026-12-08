import { describe, expect, test } from "vitest";
import { type BookDetailType } from "../api/get-book";
import {
    composePublishedDate,
    splitPublishedDate,
    toUpdateBookFormValues,
    toUpdateBookRequestBody,
    UpdateBookFormSchema,
    type UpdateBookFormType,
} from "./update-book-request-type";

/**
 * 書籍詳細を作る
 * @param values 上書きする値
 * @returns 書籍詳細
 */
function createBook(values: Partial<BookDetailType> = {}): BookDetailType {
    return {
        id: "book-1",
        title: "十角館の殺人",
        publishedDate: "1987-09-05",
        readingStatusId: 2,
        readingStatusLabel: "読書中",
        currentPage: 120,
        memo: "メモ",
        iconId: 3,
        icon: "📘",
        updatedAt: "2026-12-01T00:00:00.000Z",
        works: [
            { id: "work-1", title: "作品1", sort: 1, memo: null, iconId: 3, icon: "📘", deleteFlg: false },
            { id: "work-2", title: "作品2", sort: 2, memo: null, iconId: 4, icon: null, deleteFlg: false },
            { id: "work-3", title: "作品3", sort: null, memo: null, iconId: 3, icon: "📘", deleteFlg: true },
        ],
        authors: [{ name: "綾辻行人" }],
        tags: [{ id: "tag-1", name: "ミステリー", sort: 1 }],
        ...values,
    };
}

/**
 * 検証を通る最小のフォームの値を作る
 * @param values 上書きする値
 * @returns フォームの値
 */
function createFormValues(values: Partial<UpdateBookFormType> = {}): UpdateBookFormType {
    return {
        title: "十角館の殺人",
        iconId: 1,
        authorNames: [{ name: "" }],
        publishedDate: { year: "", month: "", day: "" },
        currentPage: "",
        readingStatus: "1",
        memo: "",
        tags: [],
        works: [{ workId: "work-1", title: "作品1", icon: null }],
        ...values,
    };
}

/**
 * フォームの値を検証し、エラーメッセージの一覧を返す
 * @param values 上書きする値
 * @returns エラーメッセージの一覧（通過した場合は空）
 */
function getErrorMessages(values: Partial<UpdateBookFormType>): string[] {
    const result = UpdateBookFormSchema.safeParse(createFormValues(values));
    return result.error?.issues.map((e) => e.message) ?? [];
}

describe("splitPublishedDate", () => {

    test("null の場合、すべて空文字になること", () => {
        expect(splitPublishedDate(null)).toEqual({ year: "", month: "", day: "" });
    });

    test("年だけの場合、月・日が空文字になること", () => {
        expect(splitPublishedDate("1987")).toEqual({ year: "1987", month: "", day: "" });
    });

    test("年月の場合、日が空文字になること", () => {
        expect(splitPublishedDate("1987-09")).toEqual({ year: "1987", month: "09", day: "" });
    });

    test("年月日の場合、それぞれに分かれること", () => {
        expect(splitPublishedDate("1987-09-05")).toEqual({ year: "1987", month: "09", day: "05" });
    });

    test.each([null, "1987", "1987-09", "1987-09-05"])("composePublishedDate で元の値（%s）に戻ること", (value) => {
        expect(composePublishedDate(splitPublishedDate(value))).toBe(value);
    });
});

describe("toUpdateBookFormValues", () => {

    test("書籍詳細の値がフォームの形になること", () => {
        expect(toUpdateBookFormValues(createBook())).toEqual({
            title: "十角館の殺人",
            iconId: 3,
            authorNames: [{ name: "綾辻行人" }],
            publishedDate: { year: "1987", month: "09", day: "05" },
            currentPage: "120",
            readingStatus: "2",
            memo: "メモ",
            tags: [{ id: "tag-1", name: "ミステリー" }],
            works: [
                { workId: "work-1", title: "作品1", icon: "📘" },
                { workId: "work-2", title: "作品2", icon: null },
            ],
        });
    });

    test("削除済みの作品を除き、取得した並びのままになること", () => {
        const book = createBook({
            works: [
                { id: "work-b", title: "B", sort: 1, memo: null, iconId: 1, icon: null, deleteFlg: false },
                { id: "work-a", title: "A", sort: 2, memo: null, iconId: 1, icon: null, deleteFlg: false },
                { id: "work-c", title: "C", sort: null, memo: null, iconId: 1, icon: null, deleteFlg: true },
            ],
        });
        expect(toUpdateBookFormValues(book).works.map((work) => work.workId)).toEqual(["work-b", "work-a"]);
    });

    test("未設定の値（null）が空文字になること", () => {
        const values = toUpdateBookFormValues(createBook({ publishedDate: null, currentPage: null, memo: null }));
        expect(values.publishedDate).toEqual({ year: "", month: "", day: "" });
        expect(values.currentPage).toBe("");
        expect(values.memo).toBe("");
    });

    test("著者がいない場合、空の行が1つになること", () => {
        expect(toUpdateBookFormValues(createBook({ authors: [] })).authorNames).toEqual([{ name: "" }]);
    });
});

describe("toUpdateBookRequestBody", () => {

    test("作品がフォームの並び順で、1 からの表示順になること", () => {
        const body = toUpdateBookRequestBody(createFormValues({
            works: [
                { workId: "work-2", title: "作品2", icon: null },
                { workId: "work-1", title: "作品1", icon: null },
            ],
        }), "2026-12-01T00:00:00.000Z");
        expect(body.works).toEqual([{ id: "work-2", sort: 1 }, { id: "work-1", sort: 2 }]);
    });

    test("受け取った更新日時をそのまま送ること", () => {
        expect(toUpdateBookRequestBody(createFormValues(), "2026-12-01T00:00:00.000Z").updatedAt).toBe("2026-12-01T00:00:00.000Z");
    });

    test("未入力の値が null に、読書状況・現在のページが数値になること", () => {
        const body = toUpdateBookRequestBody(createFormValues({ currentPage: " 120 ", readingStatus: "3" }), "2026-12-01T00:00:00.000Z");
        expect(body.publishedDate).toBeNull();
        expect(body.memo).toBeNull();
        expect(body.currentPage).toBe(120);
        expect(body.readingStatus).toBe(3);
    });

    test("現在のページが空の場合、null になること", () => {
        expect(toUpdateBookRequestBody(createFormValues({ currentPage: "  " }), "2026-12-01T00:00:00.000Z").currentPage).toBeNull();
    });

    test("著者の空欄の行も入力順のまま送ること", () => {
        const body = toUpdateBookRequestBody(createFormValues({ authorNames: [{ name: "" }, { name: "綾辻行人" }] }), "2026-12-01T00:00:00.000Z");
        expect(body.authorNames).toEqual([{ name: "" }, { name: "綾辻行人" }]);
    });

    test("既存のタグは ID 付きで、新しいタグは名前だけで送ること", () => {
        const body = toUpdateBookRequestBody(createFormValues({ tags: [{ id: "tag-1", name: "ミステリー" }, { name: "新しいタグ" }] }), "2026-12-01T00:00:00.000Z");
        expect(body.tags).toEqual([{ id: "tag-1", name: "ミステリー" }, { name: "新しいタグ" }]);
    });
});

describe("UpdateBookFormSchema", () => {

    test("最小の値で通ること", () => {
        expect(getErrorMessages({})).toEqual([]);
    });

    test("タイトルが空白だけの場合、エラーになること", () => {
        expect(getErrorMessages({ title: "  " })).toEqual(["タイトルを入力してください"]);
    });

    test("タイトルが101文字の場合、エラーになること", () => {
        expect(getErrorMessages({ title: "あ".repeat(101) })).toEqual(["タイトルは100文字以内で入力してください"]);
    });

    test("著者名が前後の空白を除いて重複する場合、エラーになること", () => {
        expect(getErrorMessages({ authorNames: [{ name: "綾辻行人" }, { name: " 綾辻行人 " }] })).toEqual(["著者名が重複しています"]);
    });

    test("出版年が4桁の数字でない場合、エラーになること", () => {
        expect(getErrorMessages({ publishedDate: { year: "87", month: "", day: "" } })).toEqual(["出版年は4桁の数字で入力してください"]);
    });

    test("現在のページが整数でない場合、エラーになること", () => {
        expect(getErrorMessages({ currentPage: "1.5" })).toEqual(["現在のページは0以上の整数で入力してください"]);
    });

    test("メモが2001文字の場合、エラーになること", () => {
        expect(getErrorMessages({ memo: "あ".repeat(2001) })).toEqual(["メモは2000文字以内で入力してください"]);
    });
});
