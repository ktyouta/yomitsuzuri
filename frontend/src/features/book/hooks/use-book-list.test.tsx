import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { BookListItemType, BookListQueryType } from "../api/get-books";
import { useBookList } from "./use-book-list";

// 書籍一覧 API の結果（テストごとに差し替える）
let mockBookList: { list: BookListItemType[]; total: number; totalPages: number };
// タグ一覧 API の結果（テストごとに差し替える）
let mockTagNames: string[];
// 書籍一覧 API に渡したクエリパラメータ
const useBooksMock = vi.fn<(query: BookListQueryType) => void>();

// 通信しないよう、API の呼び出しをモックする
vi.mock("../api/get-books", () => ({
    useBooks: (query: BookListQueryType) => {
        useBooksMock(query);
        return { data: { data: mockBookList } };
    },
}));

vi.mock("../api/get-book-tags", () => ({
    // 先行して始める取得は、終わらない取得にして、始まったことだけを確かめる
    bookTagsQueryOptions: { queryKey: ["book-tag", "list"], queryFn: () => new Promise(() => undefined) },
    useBookTags: () => ({
        data: { data: { list: mockTagNames.map((name, i) => ({ id: String(i + 1), name })) } },
        isPending: false,
        isError: false,
    }),
}));

/**
 * 書籍一覧 API の1件分を作る
 * @param overrides 上書きする値
 * @returns 書籍一覧の1件分
 */
function createBook(overrides: Partial<BookListItemType> = {}): BookListItemType {
    return {
        id: "01BX5ZZKBKACTAV9WEVGEMMVRZ",
        title: "黒死館殺人事件",
        updatedAt: "2026-12-03T03:00:00.000Z",
        readingStatusId: 1,
        readingStatusLabel: "未読",
        workCount: 1,
        icon: "🔍",
        ...overrides,
    };
}

/**
 * 書籍一覧のフックと、URL の確認・変更に使う値をまとめて返す
 */
function useHarness() {
    return {
        bookList: useBookList(),
        location: useLocation(),
        navigate: useNavigate(),
    };
}

/**
 * フックを描画する
 * @param initialEntry 最初に開く URL
 * @returns 描画結果
 */
function renderBookList(initialEntry = "/books") {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const client = queryClient;
    return renderHook(() => useHarness(), {
        wrapper: ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>
                <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
            </QueryClientProvider>
        ),
    });
}

/**
 * 最後に書籍一覧 API に渡したクエリパラメータを返す
 * @returns クエリパラメータ
 */
function lastQuery(): BookListQueryType | undefined {
    return useBooksMock.mock.lastCall?.[0];
}

// 描画に使った QueryClient（取得の状態を確かめるために使う）
let queryClient: QueryClient;

// 利用者の時間を日本時間に固定し、UTC への変換結果を確かめる
const ORIGINAL_TZ = process.env.TZ;

beforeEach(() => {
    process.env.TZ = "Asia/Tokyo";
    mockBookList = { list: [createBook()], total: 1, totalPages: 1 };
    mockTagNames = ["ミステリー", "短編集"];
    useBooksMock.mockClear();
});

afterEach(() => {
    process.env.TZ = ORIGINAL_TZ;
});

describe("useBookList", () => {

    describe("URL からの読み取り", () => {

        test("URL の検索条件を入力欄の初期値にし、API には日付を UTC の日時（終了日は翌日 0:00）にして渡すこと", () => {
            const { result } = renderBookList(
                "/books?keyword=館&createdAtFrom=2026-12-01&createdAtTo=2026-12-05&updatedAtFrom=2026-11-01&updatedAtTo=2026-11-30&tags=ミステリー,短編集&sort=createdAtAsc&page=2"
            );

            expect(result.current.bookList.searchCondition).toEqual({
                keyword: "館",
                createdAtFrom: "2026-12-01",
                createdAtTo: "2026-12-05",
                updatedAtFrom: "2026-11-01",
                updatedAtTo: "2026-11-30",
                tags: ["ミステリー", "短編集"],
            });
            expect(result.current.bookList.sort).toBe("createdAtAsc");
            expect(result.current.bookList.currentPage).toBe(2);
            expect(lastQuery()).toEqual({
                keyword: "館",
                createdAtFrom: "2026-11-30T15:00:00.000Z",
                createdAtTo: "2026-12-05T15:00:00.000Z",
                updatedAtFrom: "2026-10-31T15:00:00.000Z",
                updatedAtTo: "2026-11-30T15:00:00.000Z",
                tags: "ミステリー,短編集",
                sort: "createdAtAsc",
                page: "2",
            });
        });

        test("URL に指定がなければ、条件なし・既定の並び順・1ページ目で API を呼ぶこと", () => {
            const { result } = renderBookList();

            expect(result.current.bookList.sort).toBe("updatedAtDesc");
            expect(result.current.bookList.currentPage).toBe(1);
            expect(lastQuery()).toEqual({
                keyword: undefined,
                createdAtFrom: undefined,
                createdAtTo: undefined,
                updatedAtFrom: undefined,
                updatedAtTo: undefined,
                tags: undefined,
                sort: undefined,
                page: undefined,
            });
        });

        test("URL の不正な日付は、入力欄にも API の条件にも入れないこと", () => {
            const { result } = renderBookList("/books?createdAtFrom=2026-02-30&updatedAtTo=abc&createdAtTo=2026-12-05");

            expect(result.current.bookList.searchCondition.createdAtFrom).toBeNull();
            expect(result.current.bookList.searchCondition.updatedAtTo).toBeNull();
            expect(lastQuery()?.createdAtFrom).toBeUndefined();
            expect(lastQuery()?.updatedAtTo).toBeUndefined();
            expect(lastQuery()?.createdAtTo).toBe("2026-12-05T15:00:00.000Z");
        });

        test.each(["0", "-1", "1.5", "abc"])("URL のページ %s は1ページ目として扱うこと", (page) => {
            const { result } = renderBookList(`/books?page=${page}`);

            expect(result.current.bookList.currentPage).toBe(1);
            expect(lastQuery()?.page).toBeUndefined();
        });

        test("URL の並び順が選択肢にない場合は、既定の並び順として扱うこと", () => {
            const { result } = renderBookList("/books?sort=titleAsc");

            expect(result.current.bookList.sort).toBe("updatedAtDesc");
            expect(lastQuery()?.sort).toBeUndefined();
        });
    });

    describe("一覧の表示", () => {

        test("アイコンがない書籍は 📖 にし、更新日を yyyy/MM/dd（利用者の時間）にすること", () => {
            mockBookList = {
                list: [createBook({ icon: null, updatedAt: "2026-12-02T15:00:00.000Z" })],
                total: 1,
                totalPages: 1,
            };

            const { result } = renderBookList();

            expect(result.current.bookList.bookList[0]).toMatchObject({ icon: "📖", updatedAt: "2026/12/03" });
        });

        test("読書状況 ID が 2 の書籍だけを読書中として強調すること", () => {
            mockBookList = {
                list: [
                    createBook({ id: "1", readingStatusId: 1, readingStatusLabel: "未読" }),
                    createBook({ id: "2", readingStatusId: 2, readingStatusLabel: "読書中" }),
                    createBook({ id: "3", readingStatusId: 3, readingStatusLabel: "読了" }),
                ],
                total: 3,
                totalPages: 1,
            };

            const { result } = renderBookList();

            expect(result.current.bookList.bookList.map((book) => book.isReading)).toEqual([false, true, false]);
        });

        test("書籍があれば、0件の表示にしないこと", () => {
            const { result } = renderBookList();

            expect(result.current.bookList.emptyState).toBeNull();
        });

        test("書籍が1冊もなく検索条件もなければ、書籍が未登録の表示にすること", () => {
            mockBookList = { list: [], total: 0, totalPages: 0 };

            const { result } = renderBookList("/books?sort=createdAtAsc");

            expect(result.current.bookList.emptyState).toBe("noBooks");
        });

        test("検索条件に合う書籍がなければ、条件に合う書籍がない表示にすること", () => {
            mockBookList = { list: [], total: 0, totalPages: 0 };

            const { result } = renderBookList("/books?keyword=館");

            expect(result.current.bookList.emptyState).toBe("noMatch");
        });

        test("書籍はあるがページが範囲外なら、ページが範囲外の表示にすること", () => {
            mockBookList = { list: [], total: 31, totalPages: 2 };

            const { result } = renderBookList("/books?page=3");

            expect(result.current.bookList.emptyState).toBe("outOfRange");
        });
    });

    describe("検索・並び替え・ページ", () => {

        test("検索すると、入力中の検索条件を URL に反映し、並び順を引き継いで1ページ目に戻すこと", () => {
            const { result } = renderBookList("/books?sort=createdAtAsc&page=3");

            act(() => {
                result.current.bookList.onChangeKeyword("館");
                result.current.bookList.onChangeDate("createdAtFrom", "2026-12-01");
                result.current.bookList.onChangeDate("updatedAtTo", "2026-12-05");
                result.current.bookList.onToggleFilterTag("ミステリー");
            });
            act(() => {
                result.current.bookList.onToggleFilterTag("短編集");
            });
            act(() => {
                result.current.bookList.onSearch();
            });

            expect(Object.fromEntries(new URLSearchParams(result.current.location.search))).toEqual({
                keyword: "館",
                createdAtFrom: "2026-12-01",
                updatedAtTo: "2026-12-05",
                tags: "ミステリー,短編集",
                sort: "createdAtAsc",
            });
        });

        test("キーワードの入力欄で Enter を押すと検索すること", () => {
            const { result } = renderBookList();

            act(() => {
                result.current.bookList.onChangeKeyword("館");
            });
            act(() => {
                result.current.bookList.onKeywordKeyDown(createKeyDownEvent("Enter", false));
            });

            expect(result.current.location.search).toBe(`?keyword=${encodeURIComponent("館")}`);
        });

        test("日本語変換の確定の Enter では検索しないこと", () => {
            const { result } = renderBookList();

            act(() => {
                result.current.bookList.onChangeKeyword("館");
            });
            act(() => {
                result.current.bookList.onKeywordKeyDown(createKeyDownEvent("Enter", true));
            });

            expect(result.current.location.search).toBe("");
        });

        test("並び順を選ぶと、URL の検索条件を残して並び順だけを変え、1ページ目に戻すこと（入力中の値は反映しない）", () => {
            const { result } = renderBookList("/books?keyword=館&page=2");

            act(() => {
                result.current.bookList.onChangeKeyword("入力中");
            });
            act(() => {
                result.current.bookList.onChangeSort("createdAtDesc");
            });

            expect(Object.fromEntries(new URLSearchParams(result.current.location.search))).toEqual({
                keyword: "館",
                sort: "createdAtDesc",
            });
            expect(result.current.bookList.searchCondition.keyword).toBe("入力中");
        });

        test("既定の並び順を選ぶと、URL から並び順を外すこと", () => {
            const { result } = renderBookList("/books?sort=createdAtAsc");

            act(() => {
                result.current.bookList.onChangeSort("updatedAtDesc");
            });

            expect(result.current.location.search).toBe("");
        });

        test("ページを切り替えると、URL のページだけを変えること（1ページ目は URL から外す）", () => {
            const { result } = renderBookList("/books?keyword=館");

            act(() => {
                result.current.bookList.onChangePage(2);
            });
            expect(Object.fromEntries(new URLSearchParams(result.current.location.search))).toEqual({ keyword: "館", page: "2" });

            act(() => {
                result.current.bookList.onChangePage(1);
            });
            expect(Object.fromEntries(new URLSearchParams(result.current.location.search))).toEqual({ keyword: "館" });
        });

        test("戻る・進むで URL の検索条件が変わったら、入力欄もそれに合わせること", () => {
            const { result } = renderBookList("/books?keyword=館");

            act(() => {
                result.current.bookList.onChangeKeyword("入力中");
            });
            act(() => {
                result.current.navigate("/books?keyword=夜&tags=短編集");
            });

            expect(result.current.bookList.searchCondition.keyword).toBe("夜");
            expect(result.current.bookList.searchCondition.tags).toEqual(["短編集"]);
        });

        test("URL の並び順・ページだけが変わったときは、入力中の値を残すこと", () => {
            const { result } = renderBookList("/books?keyword=館");

            act(() => {
                result.current.bookList.onChangeKeyword("入力中");
            });
            act(() => {
                result.current.navigate("/books?keyword=館&page=2&sort=createdAtAsc");
            });

            expect(result.current.bookList.searchCondition.keyword).toBe("入力中");
        });

        test("検索条件をクリアすると、入力中の値・URL の検索条件・並び順・ページをすべて初期状態に戻すこと", () => {
            const { result } = renderBookList("/books?keyword=館&tags=短編集&sort=createdAtAsc&page=2");

            act(() => {
                result.current.bookList.onChangeDate("createdAtFrom", "2026-12-01");
            });
            act(() => {
                result.current.bookList.onClearSearchCondition();
            });

            expect(result.current.location.search).toBe("");
            expect(result.current.bookList.searchCondition).toEqual({
                keyword: "",
                createdAtFrom: null,
                createdAtTo: null,
                updatedAtFrom: null,
                updatedAtTo: null,
                tags: [],
            });
            expect(result.current.bookList.sort).toBe("updatedAtDesc");
        });

        test("URL に条件がなくても、検索条件をクリアすると入力中の値とタグの上限のエラーメッセージを消すこと", () => {
            mockTagNames = Array.from({ length: 21 }, (_, i) => `タグ${i + 1}`);
            const { result } = renderBookList();

            act(() => {
                result.current.bookList.onChangeKeyword("入力中");
            });
            for (const tagName of mockTagNames) {
                act(() => {
                    result.current.bookList.onToggleFilterTag(tagName);
                });
            }
            act(() => {
                result.current.bookList.onClearSearchCondition();
            });

            expect(result.current.bookList.searchCondition.keyword).toBe("");
            expect(result.current.bookList.searchCondition.tags).toEqual([]);
            expect(result.current.bookList.tagFilterErrMessage).toBe("");
        });
    });

    describe("入力・パネル", () => {

        test("日付を消すと、入力中の値を null にすること", () => {
            const { result } = renderBookList("/books?createdAtFrom=2026-12-01");

            act(() => {
                result.current.bookList.onChangeDate("createdAtFrom", null);
            });

            expect(result.current.bookList.searchCondition.createdAtFrom).toBeNull();
        });

        test("並び替え・絞り込みのパネルを開閉できること", () => {
            const { result } = renderBookList();

            act(() => {
                result.current.bookList.onToggleSortPanel();
                result.current.bookList.onToggleFilterPanel();
            });
            expect(result.current.bookList.isSortPanelOpen).toBe(true);
            expect(result.current.bookList.isFilterPanelOpen).toBe(true);

            act(() => {
                result.current.bookList.onToggleSortPanel();
            });
            expect(result.current.bookList.isSortPanelOpen).toBe(false);
        });
    });

    describe("タグの絞り込み", () => {

        test("タグの候補に、候補から消えた選択中のタグを末尾に足して並べること", () => {
            const { result } = renderBookList("/books?tags=古典");

            expect(result.current.bookList.filterTagOptions).toEqual(["ミステリー", "短編集", "古典"]);
        });

        test("戻る・進むで URL の検索条件が変わったら、タグの上限のエラーメッセージを消すこと", () => {
            mockTagNames = Array.from({ length: 21 }, (_, i) => `タグ${i + 1}`);
            const { result } = renderBookList(`/books?tags=${mockTagNames.slice(0, 20).join(",")}`);

            act(() => {
                result.current.bookList.onToggleFilterTag("タグ21");
            });
            expect(result.current.bookList.tagFilterErrMessage).toBe("タグは20個まで選べます");

            act(() => {
                result.current.navigate("/books");
            });
            expect(result.current.bookList.tagFilterErrMessage).toBe("");
        });

        test("タグを選ぶ・外すと、入力中の検索条件だけを変えること", () => {
            const { result } = renderBookList();

            act(() => {
                result.current.bookList.onToggleFilterTag("ミステリー");
            });
            expect(result.current.bookList.searchCondition.tags).toEqual(["ミステリー"]);
            expect(result.current.location.search).toBe("");

            act(() => {
                result.current.bookList.onToggleFilterTag("ミステリー");
            });
            expect(result.current.bookList.searchCondition.tags).toEqual([]);
        });

        test("21個目のタグは選べず、エラーメッセージを出すこと", () => {
            const tagNames = Array.from({ length: 21 }, (_, i) => `タグ${i + 1}`);
            mockTagNames = tagNames;
            const { result } = renderBookList();

            for (const tagName of tagNames) {
                act(() => {
                    result.current.bookList.onToggleFilterTag(tagName);
                });
            }

            expect(result.current.bookList.searchCondition.tags).toHaveLength(20);
            expect(result.current.bookList.tagFilterErrMessage).toBe("タグは20個まで選べます");
        });

        test("クリアすると、選んだタグをすべて外し、エラーメッセージを消すこと", () => {
            const { result } = renderBookList("/books?tags=ミステリー,短編集");

            act(() => {
                result.current.bookList.onClearFilterTags();
            });

            expect(result.current.bookList.searchCondition.tags).toEqual([]);
            expect(result.current.bookList.tagFilterErrMessage).toBe("");
        });
    });

    test("絞り込みの候補のタグの取得を、書籍一覧と同時に始めること", () => {
        renderBookList();

        expect(queryClient.getQueryState(["book-tag", "list"])?.fetchStatus).toBe("fetching");
    });

    test("書籍を選ぶと、書籍詳細へ移動すること", () => {
        const { result } = renderBookList();

        act(() => {
            result.current.bookList.onSelectBook("01BX5ZZKBKACTAV9WEVGEMMVRZ");
        });

        expect(result.current.location.pathname).toBe("/books/01BX5ZZKBKACTAV9WEVGEMMVRZ");
    });
});

/**
 * キーワードの入力欄のキーボードのイベントを作る
 * @param key 押したキー
 * @param isComposing 日本語変換中かどうか
 * @returns キーボードのイベント（検索の判定に使う値だけ）
 */
function createKeyDownEvent(key: string, isComposing: boolean) {
    return { key, nativeEvent: { isComposing } };
}
