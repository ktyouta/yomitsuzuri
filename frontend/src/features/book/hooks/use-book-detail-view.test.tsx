import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { useDeleteBookMutation } from "../api/delete-book";
import type { BookDetailType } from "../api/get-book";
import { useBookDetailView } from "./use-book-detail-view";

type DeleteMutationPropsType = Parameters<typeof useDeleteBookMutation>[0];

const BOOK_ID = "01BX5ZZKBKACTAV9WEVGEMMVRZ";

// 削除の mutation に渡された成功時・失敗時の処理（テストから呼び出す）
let deleteMutationProps: DeleteMutationPropsType | undefined;

// 通信しないよう、API の呼び出しをモックする
vi.mock("../api/get-book", () => ({
    useBook: () => ({ data: { data: createBookDetail() } }),
}));

vi.mock("../api/delete-book", () => ({
    useDeleteBookMutation: (props: DeleteMutationPropsType) => {
        deleteMutationProps = props;
        return { mutate: vi.fn(), isPending: false };
    },
}));

vi.mock("react-toastify", () => ({
    toast: { success: vi.fn() },
}));

/**
 * 書籍詳細 API の結果を作る
 * @returns 書籍詳細
 */
function createBookDetail(): BookDetailType {
    return {
        id: BOOK_ID,
        title: "黒死館殺人事件",
        publishedDate: null,
        readingStatusId: 1,
        readingStatusLabel: "未読",
        currentPage: null,
        memo: null,
        iconId: 1,
        icon: "🔍",
        updatedAt: "2026-12-03T03:00:00.000Z",
        works: [],
        authors: [],
        tags: [],
    };
}

/**
 * フックを描画する
 * @param queryClient 描画に使う QueryClient
 * @returns 描画結果
 */
function renderBookDetailView(queryClient: QueryClient) {
    return renderHook(() => useBookDetailView({ onStartEdit: vi.fn() }), {
        wrapper: ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={[`/books/${BOOK_ID}`]}>
                    <Routes>
                        <Route path="/books/:bookId" element={children} />
                    </Routes>
                </MemoryRouter>
            </QueryClientProvider>
        ),
    });
}

beforeEach(() => {
    deleteMutationProps = undefined;
});

describe("useBookDetailView", () => {

    describe("書籍の削除", () => {

        test("削除に成功したら、書籍の一覧・タグの候補に加えて、ゴミ箱の一覧・タグの候補を取り直すこと", () => {
            const queryClient = new QueryClient();
            const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
            renderBookDetailView(queryClient);

            act(() => {
                deleteMutationProps?.onSuccess({ message: "書籍を削除しました。" });
            });

            const invalidatedKeys = invalidateQueries.mock.calls.map(([filters]) => filters?.queryKey);
            expect(invalidatedKeys).toEqual([
                ["book", "list"],
                ["book-tag", "list"],
                ["deleted-book", "list"],
                ["deleted-book-tag", "list"],
            ]);
        });

        test("削除に失敗したら、ゴミ箱の一覧・タグの候補を取り直さないこと", () => {
            const queryClient = new QueryClient();
            const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
            renderBookDetailView(queryClient);

            act(() => {
                deleteMutationProps?.onError("書籍の削除に失敗しました。");
            });

            expect(invalidateQueries).not.toHaveBeenCalled();
        });
    });
});
