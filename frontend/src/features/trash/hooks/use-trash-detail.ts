import { bookKeys, bookTagKeys, deletedBookKeys, deletedBookTagKeys, tagKeys } from '@/app/api/query-key';
import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { getFormatDatetime } from '@/utils/date-util';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDeletedBook } from '../api/get-deleted-book';
import { useHardDeleteBookMutation } from '../api/hard-delete-book';
import { useRestoreBookMutation } from '../api/restore-book';
import { EMPTY_VALUE } from '@/constants/empty-value';
import { READING_STATUS_ID } from '@/constants/reading-status';
import { formatPublishedDate } from '@/utils/format-published-date';

// アイコンが未設定・削除済みのときに表示する絵文字
const DEFAULT_ICON = '📖';

// ゴミ箱の書籍の作品の1件分（作品の画面には移らないため、表示に使う値だけ）
export type TrashWorkViewType = {
    id: string;
    title: string;
    icon: string;
};

/**
 * ゴミ箱の書籍の詳細（読み取り専用の表示・復元・完全削除）の状態と操作をまとめる
 * @returns ゴミ箱の書籍の詳細に表示する値と、操作のイベントハンドラ
 */
export function useTrashDetail() {

    const { bookId } = useParams();
    if (!bookId) {
        throw new Error('bookId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    const queryClient = useQueryClient();
    // エラーメッセージ
    const [errMessage, setErrMessage] = useState(``);
    // 復元の確認ダイアログの開閉
    const restoreDialog = useSwitch();
    // 完全削除の確認ダイアログの開閉
    const hardDeleteDialog = useSwitch();
    // メモダイアログの開閉
    const memoDialog = useSwitch();
    // タグダイアログの開閉
    const tagDialog = useSwitch();
    // ゴミ箱の書籍の詳細（取得中は呼び出し元で中断される）
    const book = useDeletedBook(bookId).data.data;
    // 復元・完全削除のどちらかに成功したか（画面を離れるときに、詳細のキャッシュを消すかの判定に使う）
    const isRestoredRef = useRef(false);
    const isHardDeletedRef = useRef(false);

    useEffect(() => {
        return () => {
            // 同じ URL を開き直したときに、キャッシュに残った書籍が表示され続けないよう、画面を離れた後に消す
            // （戻る遷移は画面の切り替えが後から起きるため、成功時に消すと、表示中の画面が取り直して 404 になり NotFound が出る）
            if (isRestoredRef.current || isHardDeletedRef.current) {
                queryClient.removeQueries({ queryKey: deletedBookKeys.detail(bookId) });
            }
            // 完全に削除した書籍は、書籍詳細のキャッシュに残っていても開けないため消す
            if (isHardDeletedRef.current) {
                queryClient.removeQueries({ queryKey: bookKeys.detail(bookId) });
            }
        };
    }, [queryClient, bookId]);

    /**
     * ゴミ箱の一覧・タグの候補を取り直す（復元・完全削除で、ゴミ箱から書籍が無くなるため）
     */
    function invalidateTrash() {
        queryClient.invalidateQueries({ queryKey: deletedBookKeys.lists() });
        queryClient.invalidateQueries({ queryKey: deletedBookTagKeys.lists() });
    }

    // 復元リクエスト
    const restoreMutation = useRestoreBookMutation({
        bookId,
        onSuccess: (data) => {
            isRestoredRef.current = true;
            invalidateTrash();
            // 書籍の一覧・タグの候補・詳細に、復元した書籍が戻るため取り直す
            queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
            queryClient.invalidateQueries({ queryKey: bookTagKeys.lists() });
            queryClient.invalidateQueries({ queryKey: bookKeys.detail(bookId) });
            toast.success(data.message);
            appGoBack(paths.trash.path);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });
    // 完全削除リクエスト
    const hardDeleteMutation = useHardDeleteBookMutation({
        bookId,
        onSuccess: (data) => {
            isHardDeletedRef.current = true;
            invalidateTrash();
            // どの書籍にも紐づかなくなったタグは削除されるため、登録・編集のタグの候補を取り直す
            queryClient.invalidateQueries({ queryKey: tagKeys.all });
            toast.success(data.message);
            appGoBack(paths.trash.path);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });

    // 作品（書籍の復元後と同じ並び）
    const works: TrashWorkViewType[] = book.works.map((work) => ({
        id: work.id,
        title: work.title,
        icon: work.icon ?? DEFAULT_ICON,
    }));

    /**
     * ゴミ箱の一覧へ戻る
     */
    function goBack() {
        appGoBack(paths.trash.path);
    }

    /**
     * 復元の確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickRestore() {
        setErrMessage(``);
        restoreDialog.on();
    }

    /**
     * 書籍を復元する（確認ダイアログで「復元」を押したとき）
     */
    function confirmRestore() {
        restoreDialog.off();
        restoreMutation.mutate({ updatedAt: book.updatedAt });
    }

    /**
     * 完全削除の確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickHardDelete() {
        setErrMessage(``);
        hardDeleteDialog.on();
    }

    /**
     * 書籍を完全に削除する（確認ダイアログで「完全に削除」を押したとき）
     */
    function confirmHardDelete() {
        hardDeleteDialog.off();
        hardDeleteMutation.mutate({ updatedAt: book.updatedAt });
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
        isLoading: restoreMutation.isPending || hardDeleteMutation.isPending,
        onBack: goBack,
        isRestoreDialogOpen: restoreDialog.flag,
        onClickRestore: clickRestore,
        onCancelRestore: restoreDialog.off,
        onConfirmRestore: confirmRestore,
        isHardDeleteDialogOpen: hardDeleteDialog.flag,
        onClickHardDelete: clickHardDelete,
        onCancelHardDelete: hardDeleteDialog.off,
        onConfirmHardDelete: confirmHardDelete,
        isMemoDialogOpen: memoDialog.flag,
        onClickMemo: memoDialog.on,
        onCloseMemo: memoDialog.off,
        isTagDialogOpen: tagDialog.flag,
        onClickTag: tagDialog.on,
        onCloseTag: tagDialog.off,
    };
}
