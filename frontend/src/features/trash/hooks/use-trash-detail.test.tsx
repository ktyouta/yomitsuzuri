import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { DeletedBookDetailType } from "../api/get-deleted-book";
import type { useHardDeleteBookMutation } from "../api/hard-delete-book";
import type { useRestoreBookMutation } from "../api/restore-book";
import { useTrashDetail } from "./use-trash-detail";

type RestoreMutationPropsType = Parameters<typeof useRestoreBookMutation>[0];
type HardDeleteMutationPropsType = Parameters<typeof useHardDeleteBookMutation>[0];

const BOOK_ID = "01BX5ZZKBKACTAV9WEVGEMMVRZ";
const UPDATED_AT = "2026-12-02T15:00:00.000Z";

// ゴミ箱の書籍の詳細 API の結果（テストごとに差し替える）
let mockDeletedBook: DeletedBookDetailType;
// 復元・完全削除の mutation に渡された成功時・失敗時の処理（テストから呼び出す）
let restoreMutationProps: RestoreMutationPropsType | undefined;
let hardDeleteMutationProps: HardDeleteMutationPropsType | undefined;
// 復元・完全削除のリクエスト
const restoreMutate = vi.fn();
const hardDeleteMutate = vi.fn();
// 復元・完全削除の処理中かどうか（テストごとに差し替える）
let isRestorePending: boolean;
let isHardDeletePending: boolean;
// ゴミ箱の一覧へ移ったときの URL の記録
const recordMovedPath = vi.fn<(pathname: string) => void>();
// 前の画面に戻る処理を止めるか（成功した直後の、画面に留まっている間の状態を確かめるときに true にする）
let isGoBackStopped: boolean;

vi.mock("@/hooks/use-app-navigation", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@/hooks/use-app-navigation")>();
    return {
        useAppNavigation: () => {
            const navigation = actual.useAppNavigation();
            return {
                ...navigation,
                appGoBack: (defaultPath: string) => {
                    if (!isGoBackStopped) {
                        navigation.appGoBack(defaultPath);
                    }
                },
            };
        },
    };
});

// 復元 API の成功時のレスポンス
const RESTORE_SUCCESS_RESPONSE: Parameters<RestoreMutationPropsType["onSuccess"]>[0] = {
    message: "書籍を復元しました。",
    data: {
        id: BOOK_ID,
        title: "黒死館殺人事件",
        publishedDate: null,
        readingStatusId: 1,
        currentPage: null,
        memo: null,
        iconId: 1,
        updatedAt: "2026-12-18T00:00:00.000Z",
        works: [],
        authors: [],
    },
};

// 通信しないよう、API の呼び出しをモックする
vi.mock("../api/get-deleted-book", () => ({
    useDeletedBook: () => ({ data: { data: mockDeletedBook } }),
}));

vi.mock("../api/restore-book", () => ({
    useRestoreBookMutation: (props: RestoreMutationPropsType) => {
        restoreMutationProps = props;
        return { mutate: restoreMutate, isPending: isRestorePending };
    },
}));

vi.mock("../api/hard-delete-book", () => ({
    useHardDeleteBookMutation: (props: HardDeleteMutationPropsType) => {
        hardDeleteMutationProps = props;
        return { mutate: hardDeleteMutate, isPending: isHardDeletePending };
    },
}));

vi.mock("react-toastify", () => ({
    toast: { success: vi.fn() },
}));

/**
 * ゴミ箱の書籍の詳細 API の結果を作る
 * @param overrides 上書きする値
 * @returns ゴミ箱の書籍の詳細
 */
function createDeletedBook(overrides: Partial<DeletedBookDetailType> = {}): DeletedBookDetailType {
    return {
        id: BOOK_ID,
        title: "黒死館殺人事件",
        publishedDate: "1935-05-01",
        readingStatusId: 1,
        readingStatusLabel: "未読",
        currentPage: 120,
        memo: "降矢木家の謎",
        icon: "🔍",
        updatedAt: UPDATED_AT,
        works: [
            { id: "W2", title: "第二の作品", memo: "作品のメモ", icon: "🎭" },
            { id: "W1", title: "第一の作品", memo: null, icon: null },
        ],
        authors: [{ name: "小栗虫太郎" }, { name: "共著者" }],
        tags: [{ id: "T1", name: "ミステリー", sort: 1 }],
        ...overrides,
    };
}

/**
 * ゴミ箱の書籍の詳細のフックと、URL の確認に使う値をまとめて返す
 */
function useHarness() {
    return {
        trashDetail: useTrashDetail(),
        location: useLocation(),
    };
}

/**
 * ゴミ箱の一覧へ移ったときに、移動先の URL を記録する
 */
function MovedLocation() {
    recordMovedPath(useLocation().pathname);
    return null;
}

/**
 * フックを描画する（ゴミ箱の一覧へ移ると、フックの画面から離れる）
 * @param queryClient 描画に使う QueryClient
 * @returns 描画結果
 */
function renderTrashDetail(queryClient: QueryClient) {
    return renderHook(() => useHarness(), {
        wrapper: ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={[`/trash/${BOOK_ID}`]}>
                    <Routes>
                        <Route path="/trash/:bookId" element={children} />
                        <Route path="/trash" element={<MovedLocation />} />
                    </Routes>
                </MemoryRouter>
            </QueryClientProvider>
        ),
    });
}

/**
 * QueryClient に、詳細のキャッシュを入れておく
 * @param queryClient 対象の QueryClient
 */
function setDetailCaches(queryClient: QueryClient) {
    queryClient.setQueryData(["deleted-book", "detail", BOOK_ID], { data: mockDeletedBook });
    queryClient.setQueryData(["book", "detail", BOOK_ID], { data: { id: BOOK_ID } });
}

// 利用者の時間を日本時間に固定し、更新日の表示を確かめる
const ORIGINAL_TZ = process.env.TZ;

beforeEach(() => {
    process.env.TZ = "Asia/Tokyo";
    mockDeletedBook = createDeletedBook();
    restoreMutationProps = undefined;
    hardDeleteMutationProps = undefined;
    isRestorePending = false;
    isHardDeletePending = false;
    restoreMutate.mockClear();
    hardDeleteMutate.mockClear();
    vi.mocked(toast.success).mockClear();
    recordMovedPath.mockClear();
    isGoBackStopped = false;
});

afterEach(() => {
    process.env.TZ = ORIGINAL_TZ;
});

describe("useTrashDetail", () => {

    describe("表示", () => {

        test("書籍の情報を表示の形にすること", () => {
            const { result } = renderTrashDetail(new QueryClient());

            expect(result.current.trashDetail).toMatchObject({
                title: "黒死館殺人事件",
                icon: "🔍",
                authors: ["小栗虫太郎", "共著者"],
                publishedDate: "1935年5月1日",
                readingStatusLabel: "未読",
                isReading: false,
                currentPage: "120ページ",
                updatedAt: "2026/12/03",
                memo: "降矢木家の謎",
                tags: ["ミステリー"],
            });
        });

        test("作品は受け取った順のまま、ID・名前・アイコンだけを出し、アイコンがない作品は 📖 にすること", () => {
            const { result } = renderTrashDetail(new QueryClient());

            expect(result.current.trashDetail.works).toEqual([
                { id: "W2", title: "第二の作品", icon: "🎭" },
                { id: "W1", title: "第一の作品", icon: "📖" },
            ]);
        });

        test("未設定の値は、アイコン 📖・現在のページ「―」・メモ空文字・読書状況 null にすること", () => {
            mockDeletedBook = createDeletedBook({ icon: null, currentPage: null, memo: null, readingStatusLabel: null, publishedDate: null });

            const { result } = renderTrashDetail(new QueryClient());

            expect(result.current.trashDetail).toMatchObject({
                icon: "📖",
                currentPage: "―",
                memo: "",
                readingStatusLabel: null,
                publishedDate: "―",
            });
        });

        test("読書状況 ID が 2 の書籍を読書中として強調すること", () => {
            mockDeletedBook = createDeletedBook({ readingStatusId: 2, readingStatusLabel: "読書中" });

            const { result } = renderTrashDetail(new QueryClient());

            expect(result.current.trashDetail.isReading).toBe(true);
        });

        test.each([
            { restore: true, hardDelete: false, expected: true },
            { restore: false, hardDelete: true, expected: true },
            { restore: false, hardDelete: false, expected: false },
        ])("処理中の表示は、復元 $restore・完全削除 $hardDelete のとき $expected になること", ({ restore, hardDelete, expected }) => {
            isRestorePending = restore;
            isHardDeletePending = hardDelete;

            const { result } = renderTrashDetail(new QueryClient());

            expect(result.current.trashDetail.isLoading).toBe(expected);
        });
    });

    describe("確認ダイアログ", () => {

        test("復元を押すと、前回のエラーを消して確認ダイアログを開き、確認すると表示中の更新日時で復元すること", () => {
            const { result } = renderTrashDetail(new QueryClient());
            act(() => {
                restoreMutationProps?.onError("前回のエラー");
            });

            act(() => {
                result.current.trashDetail.onClickRestore();
            });
            expect(result.current.trashDetail.errMessage).toBe("");
            expect(result.current.trashDetail.isRestoreDialogOpen).toBe(true);

            act(() => {
                result.current.trashDetail.onConfirmRestore();
            });
            expect(result.current.trashDetail.isRestoreDialogOpen).toBe(false);
            expect(restoreMutate).toHaveBeenCalledWith({ updatedAt: UPDATED_AT });
        });

        test("完全に削除を押すと、前回のエラーを消して確認ダイアログを開き、確認すると表示中の更新日時で完全に削除すること", () => {
            const { result } = renderTrashDetail(new QueryClient());
            act(() => {
                hardDeleteMutationProps?.onError("前回のエラー");
            });

            act(() => {
                result.current.trashDetail.onClickHardDelete();
            });
            expect(result.current.trashDetail.errMessage).toBe("");
            expect(result.current.trashDetail.isHardDeleteDialogOpen).toBe(true);

            act(() => {
                result.current.trashDetail.onConfirmHardDelete();
            });
            expect(result.current.trashDetail.isHardDeleteDialogOpen).toBe(false);
            expect(hardDeleteMutate).toHaveBeenCalledWith({ updatedAt: UPDATED_AT });
        });

        test("キャンセルすると、確認ダイアログを閉じて、復元・完全削除をしないこと", () => {
            const { result } = renderTrashDetail(new QueryClient());

            act(() => {
                result.current.trashDetail.onClickRestore();
            });
            act(() => {
                result.current.trashDetail.onCancelRestore();
            });
            act(() => {
                result.current.trashDetail.onClickHardDelete();
            });
            act(() => {
                result.current.trashDetail.onCancelHardDelete();
            });

            expect(result.current.trashDetail.isRestoreDialogOpen).toBe(false);
            expect(result.current.trashDetail.isHardDeleteDialogOpen).toBe(false);
            expect(restoreMutate).not.toHaveBeenCalled();
            expect(hardDeleteMutate).not.toHaveBeenCalled();
        });
    });

    describe("復元", () => {

        test("成功したら、ゴミ箱と書籍の一覧・タグの候補・書籍詳細を取り直し、メッセージを出してゴミ箱の一覧へ戻ること", () => {
            const queryClient = new QueryClient();
            const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
            renderTrashDetail(queryClient);

            act(() => {
                restoreMutationProps?.onSuccess(RESTORE_SUCCESS_RESPONSE);
            });

            expect(invalidateQueries.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
                ["deleted-book", "list"],
                ["deleted-book-tag", "list"],
                ["book", "list"],
                ["book-tag", "list"],
                ["book", "detail", BOOK_ID],
            ]);
            expect(toast.success).toHaveBeenCalledWith(RESTORE_SUCCESS_RESPONSE.message);
            expect(recordMovedPath).toHaveBeenCalledWith("/trash");
        });

        test("成功した直後はゴミ箱の詳細のキャッシュを残し、画面を離れた後に、ゴミ箱の詳細のキャッシュだけを消すこと（書籍詳細のキャッシュは残す）", () => {
            isGoBackStopped = true;
            const queryClient = new QueryClient();
            setDetailCaches(queryClient);
            const { unmount } = renderTrashDetail(queryClient);

            act(() => {
                restoreMutationProps?.onSuccess(RESTORE_SUCCESS_RESPONSE);
            });
            expect(queryClient.getQueryData(["deleted-book", "detail", BOOK_ID])).toBeDefined();

            unmount();

            expect(queryClient.getQueryData(["deleted-book", "detail", BOOK_ID])).toBeUndefined();
            expect(queryClient.getQueryData(["book", "detail", BOOK_ID])).toBeDefined();
        });

        test("失敗したら、エラーメッセージを出し、画面を移らないこと", () => {
            const { result } = renderTrashDetail(new QueryClient());

            act(() => {
                restoreMutationProps?.onError("書籍がすでに更新されています。");
            });

            expect(result.current.trashDetail.errMessage).toBe("書籍がすでに更新されています。");
            expect(result.current.location.pathname).toBe(`/trash/${BOOK_ID}`);
            expect(recordMovedPath).not.toHaveBeenCalled();
        });
    });

    describe("完全削除", () => {

        test("成功したら、ゴミ箱の一覧・タグの候補と、ユーザーのタグの候補を取り直し、メッセージを出してゴミ箱の一覧へ戻ること", () => {
            const queryClient = new QueryClient();
            const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
            renderTrashDetail(queryClient);

            act(() => {
                hardDeleteMutationProps?.onSuccess({ message: "書籍を完全に削除しました。" });
            });

            expect(invalidateQueries.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
                ["deleted-book", "list"],
                ["deleted-book-tag", "list"],
                ["tags"],
            ]);
            expect(toast.success).toHaveBeenCalledWith("書籍を完全に削除しました。");
            expect(recordMovedPath).toHaveBeenCalledWith("/trash");
        });

        test("成功した直後は詳細のキャッシュを残し、画面を離れた後に、ゴミ箱の詳細と書籍詳細のキャッシュを消すこと", () => {
            isGoBackStopped = true;
            const queryClient = new QueryClient();
            setDetailCaches(queryClient);
            const { unmount } = renderTrashDetail(queryClient);

            act(() => {
                hardDeleteMutationProps?.onSuccess({ message: "書籍を完全に削除しました。" });
            });
            expect(queryClient.getQueryData(["deleted-book", "detail", BOOK_ID])).toBeDefined();
            expect(queryClient.getQueryData(["book", "detail", BOOK_ID])).toBeDefined();

            unmount();

            expect(queryClient.getQueryData(["deleted-book", "detail", BOOK_ID])).toBeUndefined();
            expect(queryClient.getQueryData(["book", "detail", BOOK_ID])).toBeUndefined();
        });

        test("失敗したら、エラーメッセージを出し、画面を移らないこと", () => {
            const { result } = renderTrashDetail(new QueryClient());

            act(() => {
                hardDeleteMutationProps?.onError("書籍が見つかりませんでした。");
            });

            expect(result.current.trashDetail.errMessage).toBe("書籍が見つかりませんでした。");
            expect(recordMovedPath).not.toHaveBeenCalled();
        });
    });

    test("復元・完全削除に成功しないまま画面を離れたときは、詳細のキャッシュを消さないこと", () => {
        const queryClient = new QueryClient();
        setDetailCaches(queryClient);
        const { unmount } = renderTrashDetail(queryClient);

        unmount();

        expect(queryClient.getQueryData(["deleted-book", "detail", BOOK_ID])).toBeDefined();
        expect(queryClient.getQueryData(["book", "detail", BOOK_ID])).toBeDefined();
    });
});
