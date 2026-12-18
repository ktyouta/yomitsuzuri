import { paths } from "@/config/paths";
import { TAG_NAME_SEPARATOR } from "@/constants/tag-name";
import { useAppNavigation } from "@/hooks/use-app-navigation";
import { useDelayedFlag } from "@/hooks/use-delayed-flag";
import { useSwitch } from "@/hooks/use-switch";
import { useTransitionSearchParams } from "@/hooks/use-transition-search-params";
import { getFormatDatetime, isDateString, toUtcStartOfDay, toUtcStartOfNextDay } from "@/utils/date-util";
import { usePrefetchQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { type DeletedBookListQueryType, useDeletedBooks } from "../api/get-deleted-books";
import { deletedBookTagsQueryOptions, useDeletedBookTags } from "../api/get-deleted-book-tags";
import { TRASH_QUERY_KEY } from "../constants/trash-query-params";
import { TRASH_SORT_OPTIONS, type TrashSortType, DEFAULT_TRASH_SORT } from "../constants/trash-sort-options";
import { READING_STATUS_ID } from "@/constants/reading-status";
import { type TrashSearchDateField, type TrashSearchFilter, initialTrashSearchFilter, MAX_TRASH_FILTER_TAG_COUNT } from "../types/trash-search-filter";

// 検索中のオーバーレイを出すまでの待ち時間（ミリ秒。すぐに終わる検索では出さない）
const OVERLAY_DELAY_MS = 250;
// アイコンが未設定・削除済みの書籍に表示する絵文字
const DEFAULT_BOOK_ICON = '📖';

// キーワードの入力欄のキーボードのイベントのうち、検索の判定に使う値
type KeywordKeyDownEventType = Pick<React.KeyboardEvent, "key"> & { nativeEvent: Pick<KeyboardEvent, "isComposing"> };

// 画面に表示する書籍（一覧の1件分）
export type TrashBookViewType = {
    id: string;
    title: string;
    icon: string;
    readingStatusLabel: string | null;
    isReading: boolean;
    // 作品数（個別に削除していた作品も含む。復元で戻る作品の数）
    workCount: number;
    updatedAt: string;
};

/**
 * 一覧が0件のときの表示の種類
 * - noBooks: ゴミ箱に書籍が1冊もない
 * - noMatch: 検索条件に合う書籍がない
 * - outOfRange: 書籍はあるが、表示中のページが範囲外
 */
export type TrashListEmptyStateType = 'noBooks' | 'noMatch' | 'outOfRange';

/**
 * URL の日付を読み取る
 * @param value URL の値
 * @returns 日付（yyyy-MM-dd）として正しければその値、正しくない・指定がなければ null
 */
function readDateParam(value: string | null): string | null {

    return value !== null && isDateString(value) ? value : null;
}

/**
 * URL のクエリパラメータから検索条件を読み取る（不正な日付は条件から外す）
 * @param searchParams URL のクエリパラメータ
 * @returns 検索条件
 */
function readSearchFilter(searchParams: URLSearchParams): TrashSearchFilter {

    return {
        keyword: searchParams.get(TRASH_QUERY_KEY.KEYWORD) ?? '',
        createdAtFrom: readDateParam(searchParams.get(TRASH_QUERY_KEY.CREATED_AT_FROM)),
        createdAtTo: readDateParam(searchParams.get(TRASH_QUERY_KEY.CREATED_AT_TO)),
        updatedAtFrom: readDateParam(searchParams.get(TRASH_QUERY_KEY.UPDATED_AT_FROM)),
        updatedAtTo: readDateParam(searchParams.get(TRASH_QUERY_KEY.UPDATED_AT_TO)),
        tags: (searchParams.get(TRASH_QUERY_KEY.TAGS) ?? '').split(TAG_NAME_SEPARATOR).filter((tagName) => tagName !== ''),
    };
}

/**
 * 検索条件を URL のクエリパラメータに変換する（未指定の条件は含めない）
 * @param condition 検索条件
 * @returns URL のクエリパラメータ
 */
function toSearchFilterParams(condition: TrashSearchFilter): Record<string, string> {

    const params: Record<string, string> = {};
    if (condition.keyword) {
        params[TRASH_QUERY_KEY.KEYWORD] = condition.keyword;
    }
    if (condition.createdAtFrom) {
        params[TRASH_QUERY_KEY.CREATED_AT_FROM] = condition.createdAtFrom;
    }
    if (condition.createdAtTo) {
        params[TRASH_QUERY_KEY.CREATED_AT_TO] = condition.createdAtTo;
    }
    if (condition.updatedAtFrom) {
        params[TRASH_QUERY_KEY.UPDATED_AT_FROM] = condition.updatedAtFrom;
    }
    if (condition.updatedAtTo) {
        params[TRASH_QUERY_KEY.UPDATED_AT_TO] = condition.updatedAtTo;
    }
    if (condition.tags.length > 0) {
        params[TRASH_QUERY_KEY.TAGS] = condition.tags.join(TAG_NAME_SEPARATOR);
    }
    return params;
}

/**
 * ゴミ箱一覧画面の状態を組み立てる
 * @returns ゴミ箱一覧画面に表示する値と、操作のイベントハンドラ
 */
export function useTrashList() {

    // クエリパラメータ（検索条件・並び順・ページ）
    const [searchParams, setSearchParams, isPending] = useTransitionSearchParams();
    // URL の検索条件
    const urlCondition = useMemo(() => readSearchFilter(searchParams), [searchParams]);
    // URL の検索条件の比較用の値（戻る・進むで検索条件が変わったかを判定する）
    const urlConditionKey = JSON.stringify(urlCondition);
    // 検索条件（入力中の値）
    const [searchCondition, setSearchCondition] = useState<TrashSearchFilter>(urlCondition);
    // 前回のレンダーでの URL の検索条件の比較用の値
    const [prevUrlConditionKey, setPrevUrlConditionKey] = useState(urlConditionKey);
    // タグの絞り込みダイアログのエラーメッセージ
    const [tagFilterErrMessage, setTagFilterErrMessage] = useState('');

    // URL の検索条件が変わったら、入力欄もそれに合わせる（並び順・ページだけが変わったときは、入力中の値を残す）
    if (urlConditionKey !== prevUrlConditionKey) {
        setPrevUrlConditionKey(urlConditionKey);
        setSearchCondition(urlCondition);
        setTagFilterErrMessage('');
    }

    // 表示中のページ（URL の値が1以上の整数でない場合は1ページ目）
    const pageNumber = Number(searchParams.get(TRASH_QUERY_KEY.PAGE));
    const currentPage = Number.isInteger(pageNumber) && pageNumber >= 1 ? pageNumber : 1;
    // 並び順（URL の値が選択肢にない場合は既定）
    const sort = TRASH_SORT_OPTIONS.find((option) => option.value === searchParams.get(TRASH_QUERY_KEY.SORT))?.value
        ?? DEFAULT_TRASH_SORT;

    // ゴミ箱一覧 API のクエリパラメータ（日付は UTC の日時にし、終了日は翌日の 0:00 にする）
    const query: DeletedBookListQueryType = {
        keyword: urlCondition.keyword || undefined,
        createdAtFrom: urlCondition.createdAtFrom ? toUtcStartOfDay(urlCondition.createdAtFrom) ?? undefined : undefined,
        createdAtTo: urlCondition.createdAtTo ? toUtcStartOfNextDay(urlCondition.createdAtTo) ?? undefined : undefined,
        updatedAtFrom: urlCondition.updatedAtFrom ? toUtcStartOfDay(urlCondition.updatedAtFrom) ?? undefined : undefined,
        updatedAtTo: urlCondition.updatedAtTo ? toUtcStartOfNextDay(urlCondition.updatedAtTo) ?? undefined : undefined,
        tags: urlCondition.tags.length > 0 ? urlCondition.tags.join(TAG_NAME_SEPARATOR) : undefined,
        sort: sort !== DEFAULT_TRASH_SORT ? sort : undefined,
        page: currentPage > 1 ? String(currentPage) : undefined,
    };
    // 絞り込みの候補のタグの取得を、ゴミ箱一覧の取得と同時に始める（ゴミ箱一覧の取得中は中断されて、後の useDeletedBookTags が取得を始められないため）
    usePrefetchQuery(deletedBookTagsQueryOptions);
    // ゴミ箱の書籍の一覧（取得中は呼び出し元の Suspense で中断される）
    const deletedBooksQuery = useDeletedBooks(query);
    // 表示中のページの書籍・検索条件に合う件数・総ページ数
    const { list, total, totalPages } = deletedBooksQuery.data.data;
    // 絞り込みの候補のタグ
    const tagsQuery = useDeletedBookTags();
    // タグの絞り込みダイアログの開閉
    const tagFilterDialog = useSwitch();
    // 並び替えのパネルの開閉
    const [isSortPanelOpen, setIsSortPanelOpen] = useState(false);
    // 絞り込みのパネルの開閉
    const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
    // 検索中のオーバーレイの表示フラグ
    const isShowOverlay = useDelayedFlag(isPending, OVERLAY_DELAY_MS);
    // 画面遷移
    const { appNavigate } = useAppNavigation();

    // 画面に表示するゴミ箱の書籍の一覧
    const bookList = useMemo((): TrashBookViewType[] => {
        return list.map((book) => ({
            id: book.id,
            title: book.title,
            icon: book.icon ?? DEFAULT_BOOK_ICON,
            readingStatusLabel: book.readingStatusLabel,
            isReading: book.readingStatusId === READING_STATUS_ID.READING,
            workCount: book.workCount,
            updatedAt: getFormatDatetime(new Date(book.updatedAt), 'yyyy/MM/dd'),
        }));
    }, [list]);

    // 一覧が0件のときの表示の種類（URL に検索条件があれば「条件に合う書籍がない」にする）
    const hasCondition = Object.keys(toSearchFilterParams(urlCondition)).length > 0;
    let emptyState: TrashListEmptyStateType | null = null;
    if (list.length === 0) {
        if (total > 0) {
            emptyState = 'outOfRange';
        }
        else {
            emptyState = hasCondition ? 'noMatch' : 'noBooks';
        }
    }

    // タグの絞り込みダイアログに並べるタグ（候補から消えた選択中のタグも外せるよう、末尾に残す）
    const filterTagOptions = useMemo(() => {
        const candidateTags = tagsQuery.data?.data.list.map((tag) => tag.name) ?? [];
        const candidateTagSet = new Set(candidateTags);
        return [...candidateTags, ...searchCondition.tags.filter((tagName) => !candidateTagSet.has(tagName))];
    }, [tagsQuery.data, searchCondition.tags]);

    /**
     * キーワードの入力中の値を変える
     * @param keyword 入力した値
     */
    function changeKeyword(keyword: string) {
        setSearchCondition((prev) => ({ ...prev, keyword }));
    }

    /**
     * 絞り込みの日付の入力中の値を変える
     * @param field 変える日付の項目
     * @param date 選んだ日付（yyyy-MM-dd）。消した場合は null
     */
    function changeDate(field: TrashSearchDateField, date: string | null) {
        setSearchCondition((prev) => ({ ...prev, [field]: date }));
    }

    /**
     * 並び替えのパネルを開閉する
     */
    function toggleSortPanel() {
        setIsSortPanelOpen((prev) => !prev);
    }

    /**
     * 絞り込みのパネルを開閉する
     */
    function toggleFilterPanel() {
        setIsFilterPanelOpen((prev) => !prev);
    }

    /**
     * 検索する（入力中の検索条件を URL に反映し、1ページ目に戻す。並び順は引き継ぐ）
     */
    function search() {
        const params = toSearchFilterParams(searchCondition);
        if (sort !== DEFAULT_TRASH_SORT) {
            params[TRASH_QUERY_KEY.SORT] = sort;
        }
        setSearchParams(params);
    }

    /**
     * 検索条件をクリアする（入力中の値・検索条件・並び順・ページをすべて初期状態に戻し、すぐに反映する）
     */
    function clearSearchCondition() {
        setSearchCondition(initialTrashSearchFilter);
        setTagFilterErrMessage('');
        setSearchParams({});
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
     * 並び順を変える（選んだ時点で反映し、1ページ目に戻す。入力中の検索条件は反映しない）
     * @param newSort 選んだ並び順
     */
    function changeSort(newSort: TrashSortType) {
        const params = Object.fromEntries(searchParams);
        delete params[TRASH_QUERY_KEY.PAGE];
        if (newSort === DEFAULT_TRASH_SORT) {
            delete params[TRASH_QUERY_KEY.SORT];
        }
        else {
            params[TRASH_QUERY_KEY.SORT] = newSort;
        }
        setSearchParams(params);
    }

    /**
     * ページを切り替える
     * @param page 表示するページ
     */
    function changePage(page: number) {
        const params = Object.fromEntries(searchParams);
        if (page > 1) {
            params[TRASH_QUERY_KEY.PAGE] = String(page);
        }
        else {
            delete params[TRASH_QUERY_KEY.PAGE];
        }
        setSearchParams(params);
    }

    /**
     * ゴミ箱の書籍の詳細へ移動する
     * @param bookId 書籍 ID
     */
    function selectBook(bookId: string) {
        appNavigate(paths.trashDetail.getHref(bookId));
    }

    /**
     * タグの絞り込みダイアログを閉じる
     */
    function closeTagFilterDialog() {
        setTagFilterErrMessage('');
        tagFilterDialog.off();
    }

    /**
     * 絞り込みに使うタグの選択を切り替える（検索したときに反映する）
     * @param tagName 切り替えるタグ名
     */
    function toggleFilterTag(tagName: string) {
        if (searchCondition.tags.includes(tagName)) {
            setSearchCondition((prev) => ({ ...prev, tags: prev.tags.filter((e) => e !== tagName) }));
            setTagFilterErrMessage('');
            return;
        }
        if (searchCondition.tags.length >= MAX_TRASH_FILTER_TAG_COUNT) {
            setTagFilterErrMessage(`タグは${MAX_TRASH_FILTER_TAG_COUNT}個まで選べます`);
            return;
        }
        setSearchCondition((prev) => ({ ...prev, tags: [...prev.tags, tagName] }));
        setTagFilterErrMessage('');
    }

    /**
     * 絞り込みに使うタグの選択をすべて外す（検索したときに反映する）
     */
    function clearFilterTags() {
        setSearchCondition((prev) => ({ ...prev, tags: [] }));
        setTagFilterErrMessage('');
    }

    return {
        bookList,
        total,
        totalPages,
        currentPage,
        emptyState,
        searchCondition,
        onChangeKeyword: changeKeyword,
        onChangeDate: changeDate,
        onSearch: search,
        onClearSearchCondition: clearSearchCondition,
        onKeywordKeyDown: handleKeywordKeyDown,
        sort,
        onChangeSort: changeSort,
        onChangePage: changePage,
        onSelectBook: selectBook,
        isSortPanelOpen,
        onToggleSortPanel: toggleSortPanel,
        isFilterPanelOpen,
        onToggleFilterPanel: toggleFilterPanel,
        isShowOverlay,
        filterTagOptions,
        isFilterTagsLoading: tagsQuery.isPending,
        isFilterTagsError: tagsQuery.isError,
        isTagFilterDialogOpen: tagFilterDialog.flag,
        onOpenTagFilterDialog: tagFilterDialog.on,
        onCloseTagFilterDialog: closeTagFilterDialog,
        onToggleFilterTag: toggleFilterTag,
        onClearFilterTags: clearFilterTags,
        tagFilterErrMessage,
    };
}
