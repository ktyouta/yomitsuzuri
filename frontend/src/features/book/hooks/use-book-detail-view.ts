import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { getFormatDatetime } from '@/utils/date-util';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useBook } from '../api/get-book';
import { useDeleteBookMutation } from '../api/delete-book';
import { bookKeys, bookTagKeys } from '../api/query-key';
import { EMPTY_VALUE } from '../constants/empty-value';
import { READING_STATUS_ID } from '../constants/reading-status';

// アイコンが論理削除されているときに表示する絵文字（書籍一覧と同じ）
const DEFAULT_ICON = '📖';

// 閲覧モードの作品の1件分
export type WorkViewType = {
    id: string;
    title: string;
    icon: string;
    isDeleted: boolean;
};

type PropsType = {
    onStartEdit: () => void;
};

/**
 * 出版日（YYYY / YYYY-MM / YYYY-MM-DD）を表示の形（1987年9月5日）にする
 * @param value 出版日（未設定は null）
 * @returns 表示する出版日（未設定は「―」）
 */
function formatPublishedDate(value: string | null): string {
    if (value === null) {
        return EMPTY_VALUE;
    }
    const [year, month, day] = value.split('-');
    return [
        `${year}年`,
        month ? `${Number(month)}月` : '',
        day ? `${Number(day)}日` : '',
    ].join('');
}

/**
 * 書籍詳細の閲覧モードの状態と操作をまとめる
 * @param props 編集モードへ切り替える処理
 * @returns 閲覧モードに表示する値と、操作のイベントハンドラ
 */
export function useBookDetailView(props: PropsType) {

    const { bookId } = useParams();
    if (!bookId) {
        throw new Error('bookId が指定されていません');
    }

    // 画面遷移
    const { appNavigate, appGoBack } = useAppNavigation();
    const queryClient = useQueryClient();
    // エラーメッセージ
    const [errMessage, setErrMessage] = useState(``);
    // 削除確認ダイアログの開閉
    const deleteDialog = useSwitch();
    // メモダイアログの開閉
    const memoDialog = useSwitch();
    // タグダイアログの開閉
    const tagDialog = useSwitch();
    // 書籍詳細（取得中は呼び出し元で中断される）
    const book = useBook(bookId).data.data;
    // 作品追加画面のパス（function 宣言の中では、上の bookId の undefined の除外が型に効かないため、ここで組み立てる）
    const workCreateHref = paths.workCreate.getHref(bookId);

    // 削除リクエスト
    const deleteMutation = useDeleteBookMutation({
        bookId,
        onSuccess: (data) => {
            // 詳細は無効化しない（表示中に取り直すと、削除済みのため NotFound になるため）
            queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
            queryClient.invalidateQueries({ queryKey: bookTagKeys.lists() });
            toast.success(data.message);
            appGoBack(paths.book.path);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });

    // 作品（削除済みは取得した順のまま末尾にある）
    const works: WorkViewType[] = book.works.map((work) => ({
        id: work.id,
        title: work.title,
        icon: work.icon ?? DEFAULT_ICON,
        isDeleted: work.deleteFlg,
    }));

    /**
     * 一覧画面へ戻る
     */
    function goBack() {
        appGoBack(paths.book.path);
    }

    /**
     * 作品の詳細へ移動する
     * @param workId 作品 ID
     */
    function selectWork(workId: string) {
        appNavigate(paths.workDetail.getHref(workId));
    }

    /**
     * 作品追加画面へ移動する
     */
    function addWork() {
        appNavigate(workCreateHref);
    }

    /**
     * 削除確認ダイアログを開く（前回の削除のエラーは消す）
     */
    function clickDelete() {
        setErrMessage(``);
        deleteDialog.on();
    }

    /**
     * 書籍を削除する（確認ダイアログで「削除」を押したとき）
     */
    function confirmDelete() {
        deleteDialog.off();
        deleteMutation.mutate({ updatedAt: book.updatedAt });
    }

    return {
        title: book.title,
        icon: book.icon ?? DEFAULT_ICON,
        // 著者は1人ずつ札にして表示するため、名前の配列で渡す（未設定は空の配列）
        authors: book.authors.map((author) => author.name),
        publishedDate: formatPublishedDate(book.publishedDate),
        // 読書状況は札にするかどうかを未設定かで決めるため、未設定は null のまま渡す
        readingStatusLabel: book.readingStatusLabel,
        isReading: book.readingStatusId === READING_STATUS_ID.READING,
        currentPage: book.currentPage === null ? EMPTY_VALUE : `${book.currentPage}ページ`,
        updatedAt: getFormatDatetime(new Date(book.updatedAt), 'yyyy/MM/dd'),
        works,
        memo: book.memo ?? ``,
        tags: book.tags.map((tag) => tag.name),
        errMessage,
        isLoading: deleteMutation.isPending,
        onStartEdit: props.onStartEdit,
        onBack: goBack,
        onSelectWork: selectWork,
        onAddWork: addWork,
        isDeleteDialogOpen: deleteDialog.flag,
        onClickDelete: clickDelete,
        onCancelDelete: deleteDialog.off,
        onConfirmDelete: confirmDelete,
        isMemoDialogOpen: memoDialog.flag,
        onClickMemo: memoDialog.on,
        onCloseMemo: memoDialog.off,
        isTagDialogOpen: tagDialog.flag,
        onClickTag: tagDialog.on,
        onCloseTag: tagDialog.off,
    };
}
