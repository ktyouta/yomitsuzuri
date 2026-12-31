import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { toast } from "react-toastify";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { useCopyWorkContentMutation } from "../api/copy-work-content";
import type { ContentCopySourceListItemType, ContentCopySourceListQueryType } from "../api/get-content-copy-sources";
import { useWorkContentCopyDialog } from "./use-work-content-copy-dialog";

type CopyMutationPropsType = Parameters<typeof useCopyWorkContentMutation>[0];
type CopySuccessType = Parameters<CopyMutationPropsType["onSuccess"]>[0];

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

// コピーの mutation に渡された成功時・失敗時の処理（テストから呼び出す）
let copyMutationProps: CopyMutationPropsType | undefined;
// コピーの実行中か（テストごとに差し替える）
let mockIsCopying: boolean;
const copyMock = vi.fn();

vi.mock("../api/copy-work-content", () => ({
    useCopyWorkContentMutation: (props: CopyMutationPropsType) => {
        copyMutationProps = props;
        return { mutate: copyMock, isPending: mockIsCopying };
    },
}));

vi.mock("react-toastify", () => ({
    toast: { success: vi.fn() },
}));

// コピーの成功時の応答（登場人物はすべて重複し、ワードだけ1件コピーした）
const COPY_SUCCESS: CopySuccessType = {
    message: "作品の内容をコピーしました。",
    data: {
        characters: { copied: [], skipped: [{ id: "c1", name: "島田潔" }] },
        characterRelations: { copied: [] },
        words: { copied: [{ id: "w1", workId: WORK_ID, text: "十字の指輪", memo: null, page: null }], skipped: [] },
        events: { copied: [] },
    },
};

// 4種類すべてをコピーした成功時の応答（取り違えに気づけるよう、件数を種類ごとに変える）
const COPY_ALL_SUCCESS: CopySuccessType = {
    message: "作品の内容をコピーしました。",
    data: {
        characters: {
            copied: Array.from({ length: 4 }, (_, i) => ({
                id: `c${i}`, workId: WORK_ID, name: `人物${i}`, iconId: 1, age: null, genderId: null, occupation: null, characteristic: null, memo: null,
            })),
            skipped: [],
        },
        characterRelations: {
            copied: Array.from({ length: 3 }, (_, i) => ({
                id: `r${i}`, workId: WORK_ID, characterId: "c0", targetCharacterId: `c${i + 1}`, relationName: "友人",
            })),
        },
        events: {
            copied: Array.from({ length: 2 }, (_, i) => ({
                id: `e${i}`, workId: WORK_ID, occurredTiming: null, content: `出来事${i}`, sortOrder: i + 1,
            })),
        },
        words: { copied: COPY_SUCCESS.data.words.copied, skipped: [] },
    },
};

const onCloseMock = vi.fn();
let queryClient: QueryClient;

/**
 * フックを描画する
 * @returns 描画結果
 */
function renderDialog() {
    return renderHook(() => useWorkContentCopyDialog({ workId: WORK_ID, workTitle: "水車館の殺人", onClose: onCloseMock }), {
        wrapper: ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        ),
    });
}

beforeEach(() => {
    mockQueryState = { hasData: true, isFetching: false };
    mockIsCopying = false;
    copyMutationProps = undefined;
    queryClient = new QueryClient();
    vi.clearAllMocks();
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

    describe("コピーの実行", () => {

        test("選んだコピー元と種類を送ること", () => {
            const { result } = renderDialog();
            act(() => result.current.onSelectSource(result.current.sourceSearch.sources[0]));
            act(() => result.current.onChangeSelection("character", true));
            act(() => result.current.onChangeSelection("word", true));

            act(() => result.current.onCopy());

            expect(copyMock).toHaveBeenCalledWith({
                sourceWorkId: SOURCE.id,
                isCopyCharacter: true,
                isCopyCharacterRelation: false,
                isCopyWord: true,
                isCopyEvent: false,
            });
        });

        test("登場人物と人物関係だけを選んだ場合、出来事とワードはコピーしない指定で送ること", () => {
            const { result } = renderDialog();
            act(() => result.current.onSelectSource(result.current.sourceSearch.sources[0]));
            act(() => result.current.onChangeSelection("character", true));
            act(() => result.current.onChangeSelection("characterRelation", true));

            act(() => result.current.onCopy());

            expect(copyMock).toHaveBeenCalledWith({
                sourceWorkId: SOURCE.id,
                isCopyCharacter: true,
                isCopyCharacterRelation: true,
                isCopyWord: false,
                isCopyEvent: false,
            });
        });

        test("4種類すべてを選んで成功したら、人物・関係・出来事・ワードの順に、それぞれの件数を伝えること", () => {
            const { result } = renderDialog();
            act(() => result.current.onChangeSelection("character", true));
            act(() => result.current.onChangeSelection("characterRelation", true));
            act(() => result.current.onChangeSelection("event", true));
            act(() => result.current.onChangeSelection("word", true));

            act(() => copyMutationProps?.onSuccess(COPY_ALL_SUCCESS));

            expect(toast.success).toHaveBeenCalledWith(
                "作品の内容をコピーしました。\n人物：4件\n関係：3件\n出来事：2件\nワード：1件",
                { autoClose: 5000, className: "whitespace-pre-line" },
            );
        });

        test("成功したら、選んだ種類だけの件数（0件を含む）を伝え、コピー先の一覧を取り直して閉じること", () => {
            const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
            const { result } = renderDialog();
            act(() => result.current.onChangeSelection("character", true));
            act(() => result.current.onChangeSelection("word", true));

            act(() => copyMutationProps?.onSuccess(COPY_SUCCESS));

            expect(toast.success).toHaveBeenCalledWith(
                "作品の内容をコピーしました。\n人物：0件\nワード：1件",
                { autoClose: 5000, className: "whitespace-pre-line" },
            );
            expect(invalidateQueries.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
                ["character", "list", WORK_ID],
                ["character-relation", "list", WORK_ID],
                ["character-relation-graph", "detail", WORK_ID],
                ["event", "list", WORK_ID],
                ["word", "list", WORK_ID],
            ]);
            expect(onCloseMock).toHaveBeenCalledTimes(1);
        });

        test("失敗したら、閉じずにエラーを出してコピー元の一覧を取り直し、コピー元の選択に戻るとエラーを消すこと", () => {
            const invalidateQueries = vi.spyOn(queryClient, "invalidateQueries");
            const { result } = renderDialog();

            act(() => copyMutationProps?.onError("コピー元の作品が見つかりませんでした。"));

            expect(result.current.error).toEqual({ message: "コピー元の作品が見つかりませんでした。", violations: [] });
            expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ["content-copy-source", "list", WORK_ID] });
            expect(onCloseMock).not.toHaveBeenCalled();

            act(() => result.current.onBackToSource());
            expect(result.current.error).toBeNull();
        });

        test("失敗したら、キーワードを残してコピー元の一覧を1ページ目に戻すこと", () => {
            const { result } = renderDialog();
            act(() => result.current.sourceSearch.onChangeKeyword("館"));
            act(() => result.current.sourceSearch.onSearch());
            act(() => result.current.sourceSearch.onChangePage(2));

            act(() => copyMutationProps?.onError("コピー元の作品が見つかりませんでした。"));

            expect(useSourcesMock).toHaveBeenLastCalledWith(WORK_ID, { keyword: "館", page: undefined });
        });

        test("入力エラーの明細を保持し、もう一度コピーすると前回のエラーを消すこと", () => {
            const violations = [{ field: "sourceWorkId", message: "コピー元には別の作品を指定してください。" }];
            const { result } = renderDialog();
            act(() => result.current.onSelectSource(result.current.sourceSearch.sources[0]));

            act(() => copyMutationProps?.onError("入力エラー", violations));
            expect(result.current.error).toEqual({ message: "入力エラー", violations });

            act(() => result.current.onCopy());
            expect(result.current.error).toBeNull();
        });

        test("実行中は閉じられず、実行中でなければ閉じられること", () => {
            mockIsCopying = true;
            const { result, rerender } = renderDialog();
            act(() => result.current.onClose());
            expect(onCloseMock).not.toHaveBeenCalled();

            mockIsCopying = false;
            rerender();
            act(() => result.current.onClose());
            expect(onCloseMock).toHaveBeenCalledTimes(1);
        });
    });
});
