import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { ContentCopySourceListItemType, ContentCopySourceListQueryType } from "../api/get-content-copy-sources";
import { useWorkContentCopyDialog } from "./use-work-content-copy-dialog";

const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";

const SOURCE: ContentCopySourceListItemType = {
    id: "01BX5ZZKBKACTAV9WEVGEMMVS1",
    title: "十角館の殺人",
    icon: null,
    bookTitle: "館シリーズ",
};

// コピー元の作品一覧 API の状態（テストごとに差し替える）
let mockQueryState: { hasData: boolean; isFetching: boolean };
// コピー元の作品一覧 API に渡した作品 ID とクエリパラメータ
const useSourcesMock = vi.fn<(workId: string, query: ContentCopySourceListQueryType) => void>();

// 通信しないよう、API の呼び出しをモックする
vi.mock("../api/get-content-copy-sources", () => ({
    useContentCopySourcesQuery: (workId: string, query: ContentCopySourceListQueryType) => {
        useSourcesMock(workId, query);
        return {
            data: mockQueryState.hasData ? { data: { list: [SOURCE], total: 31, totalPages: 2 } } : undefined,
            isFetching: mockQueryState.isFetching,
            isPlaceholderData: false,
            refetch: vi.fn(),
        };
    },
}));

/**
 * フックを描画する
 * @returns 描画結果
 */
function renderDialog() {
    return renderHook(() => useWorkContentCopyDialog({ workId: WORK_ID, workTitle: "水車館の殺人", onClose: vi.fn() }));
}

beforeEach(() => {
    mockQueryState = { hasData: true, isFetching: false };
    useSourcesMock.mockClear();
});

describe("useWorkContentCopyDialog", () => {

    describe("コピー元の検索", () => {

        test("最初は検索条件なしで1ページ目を取得し、アイコンがない作品には既定の絵文字を表示すること", () => {
            const { result } = renderDialog();

            expect(useSourcesMock).toHaveBeenLastCalledWith(WORK_ID, { keyword: undefined, page: undefined });
            expect(result.current.sourceSearch.sources).toEqual([{ ...SOURCE, icon: "📖" }]);
        });

        test("入力しただけでは検索せず、検索したときに1ページ目に戻してキーワードを反映すること", () => {
            const { result } = renderDialog();

            act(() => result.current.sourceSearch.onChangePage(2));
            act(() => result.current.sourceSearch.onChangeKeyword("館"));
            expect(useSourcesMock).toHaveBeenLastCalledWith(WORK_ID, { keyword: undefined, page: "2" });

            act(() => result.current.sourceSearch.onSearch());
            expect(useSourcesMock).toHaveBeenLastCalledWith(WORK_ID, { keyword: "館", page: undefined });
        });

        test("Enter で検索し、日本語変換の確定の Enter では検索しないこと", () => {
            const { result } = renderDialog();
            act(() => result.current.sourceSearch.onChangeKeyword("館"));

            act(() => result.current.sourceSearch.onKeywordKeyDown({ key: "Enter", nativeEvent: { isComposing: true } }));
            expect(result.current.sourceSearch.searchedKeyword).toBe("");

            act(() => result.current.sourceSearch.onKeywordKeyDown({ key: "Enter", nativeEvent: { isComposing: false } }));
            expect(result.current.sourceSearch.searchedKeyword).toBe("館");
        });

        test.each([
            { hasData: false, isFetching: true, isLoading: true, isError: false },
            { hasData: false, isFetching: false, isLoading: false, isError: true },
            { hasData: true, isFetching: true, isLoading: false, isError: false },
        ])("一覧の有無が $hasData・取得中が $isFetching の場合、読み込み中は $isLoading・エラーは $isError になること", ({ hasData, isFetching, isLoading, isError }) => {
            mockQueryState = { hasData, isFetching };
            const { result } = renderDialog();

            expect(result.current.sourceSearch.isLoading).toBe(isLoading);
            expect(result.current.sourceSearch.isError).toBe(isError);
        });
    });

    describe("段階", () => {

        test("作品を選ぶと内容の選択に進み、戻っても検索条件と選んだ種類が残ること", () => {
            const { result } = renderDialog();
            act(() => result.current.sourceSearch.onChangeKeyword("館"));
            act(() => result.current.sourceSearch.onSearch());

            act(() => result.current.onSelectSource(result.current.sourceSearch.sources[0]));
            expect(result.current.step).toBe("content");
            expect(result.current.selectedSource?.id).toBe(SOURCE.id);

            act(() => result.current.onChangeSelection("event", true));
            act(() => result.current.onBackToSource());
            expect(result.current.step).toBe("source");
            expect(result.current.sourceSearch.searchedKeyword).toBe("館");
            expect(result.current.selection.event).toBe(true);
        });
    });

    describe("コピーする種類", () => {

        test("最初はどれも選んでおらず、1つ選ぶとコピーできること", () => {
            const { result } = renderDialog();
            expect(result.current.selection).toEqual({ character: false, characterRelation: false, event: false, word: false });
            expect(result.current.canCopy).toBe(false);

            act(() => result.current.onChangeSelection("word", true));
            expect(result.current.canCopy).toBe(true);
        });

        test("登場人物を外すと、人物関係も外れ、ほかの種類は残ること", () => {
            const { result } = renderDialog();
            act(() => result.current.onChangeSelection("character", true));
            act(() => result.current.onChangeSelection("characterRelation", true));
            act(() => result.current.onChangeSelection("event", true));

            act(() => result.current.onChangeSelection("character", false));

            expect(result.current.selection).toEqual({ character: false, characterRelation: false, event: true, word: false });
        });
    });
});
