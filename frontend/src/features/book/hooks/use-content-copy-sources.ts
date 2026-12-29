import { useState } from 'react';
import { type ContentCopySourceListQueryType, useContentCopySourcesQuery } from '../api/get-content-copy-sources';

// アイコンが論理削除されているときに表示する絵文字（書籍詳細と同じ）
const DEFAULT_ICON = '📖';
const FIRST_PAGE = 1;

// キーワードの入力欄のキーボードのイベントのうち、検索の判定に使う値
type KeywordKeyDownEventType = Pick<React.KeyboardEvent, 'key'> & { nativeEvent: Pick<KeyboardEvent, 'isComposing'> };

// 画面に表示するコピー元の作品（一覧の1件分）
export type ContentCopySourceViewType = {
    id: string;
    title: string;
    icon: string;
    bookTitle: string;
};

// 一覧の取得に使う条件（キーワードとページは、検索したときに一緒に変えるため、1つの状態にする）
type SearchConditionType = {
    keyword: string;
    page: number;
};

/**
 * コピー元の作品の検索（キーワード・ページ・一覧）の状態と操作をまとめる
 * @param workId コピー先の作品 ID
 * @returns コピー元の作品一覧に表示する値と、操作のイベントハンドラ
 */
export function useContentCopySources(workId: string) {

    // キーワードの入力中の値（検索したときに条件へ反映する）
    const [keyword, setKeyword] = useState('');
    // 一覧の取得に使う条件
    const [condition, setCondition] = useState<SearchConditionType>({ keyword: '', page: FIRST_PAGE });

    // コピー元の作品一覧 API のクエリパラメータ
    const query: ContentCopySourceListQueryType = {
        keyword: condition.keyword || undefined,
        page: condition.page > FIRST_PAGE ? String(condition.page) : undefined,
    };
    // コピー元の作品一覧（検索・ページの切り替えの間は、前の一覧を返す）
    const sourcesQuery = useContentCopySourcesQuery(workId, query);
    // 取得した一覧（最初の取得中と、取得に失敗したときは undefined）
    const data = sourcesQuery.data?.data;

    // 画面に表示するコピー元の作品
    const sources = (data?.list ?? []).map((work): ContentCopySourceViewType => ({
        id: work.id,
        title: work.title,
        icon: work.icon ?? DEFAULT_ICON,
        bookTitle: work.bookTitle,
    }));

    /**
     * 入力中のキーワードで検索する（1ページ目に戻す）
     */
    function search() {
        setCondition({ keyword, page: FIRST_PAGE });
    }

    /**
     * キーワードの入力欄で Enter を押したら検索する（日本語変換の確定の Enter では検索しない）
     * @param event キーボードのイベント（押したキーと、日本語変換中かどうかだけを使う）
     */
    function handleKeywordKeyDown(event: KeywordKeyDownEventType) {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            search();
        }
    }

    /**
     * ページを切り替える（入力中のキーワードは反映しない）
     * @param page 表示するページ
     */
    function changePage(page: number) {
        setCondition((prev) => ({ ...prev, page }));
    }

    /**
     * 一覧を取得し直す（取得に失敗したとき）
     */
    function reload() {
        sourcesQuery.refetch();
    }

    return {
        keyword,
        searchedKeyword: condition.keyword,
        sources,
        currentPage: condition.page,
        totalPages: data?.totalPages ?? 0,
        // 失敗した後の取得し直しの間も、エラーではなく読み込み中にする
        isLoading: data === undefined && sourcesQuery.isFetching,
        isError: data === undefined && !sourcesQuery.isFetching,
        isSwitching: sourcesQuery.isPlaceholderData,
        onChangeKeyword: setKeyword,
        onKeywordKeyDown: handleKeywordKeyDown,
        onSearch: search,
        onChangePage: changePage,
        onReload: reload,
    };
}
