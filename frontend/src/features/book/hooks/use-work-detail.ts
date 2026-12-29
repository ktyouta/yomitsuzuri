import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { getFormatDatetime } from '@/utils/date-util';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDeleteWorkMutation } from '../api/delete-work';
import { useWork } from '../api/get-work';
import { useHardDeleteWorkMutation } from '../api/hard-delete-work';
import { bookKeys, workKeys } from '../api/query-key';
import { useRestoreWorkMutation } from '../api/restore-work';

// アイコンが論理削除されているときに表示する絵文字（書籍詳細と同じ）
const DEFAULT_ICON = '📖';

type ModeType = 'view' | 'edit';

/**
 * 作品詳細の共通レイアウト（戻る・見出し・タブ・閲覧・編集モードの切り替え・作品の削除・復元・完全削除）の状態と操作をまとめる
 * @returns 共通レイアウトに表示する値と、操作のイベントハンドラ
 */
export function useWorkDetail() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    const queryClient = useQueryClient();
    // 閲覧・編集モード（URL は変えないため、編集が終わると元のタブに戻る）
    const [mode, setMode] = useState<ModeType>('view');
    // エラーメッセージ
    const [errMessage, setErrMessage] = useState(``);
    // 別の作品からコピーするダイアログの開閉
    const contentCopyDialog = useSwitch();
    // 削除確認ダイアログの開閉
    const deleteDialog = useSwitch();
    // 復元の確認ダイアログの開閉
    const restoreDialog = useSwitch();
    // 完全削除の確認ダイアログの開閉
    const hardDeleteDialog = useSwitch();
    // 作品詳細（取得中は呼び出し元で中断される）
    const work = useWork(workId).data.data;

    /**
     * 作品を収録している書籍の詳細・書籍一覧を取り直す（書籍詳細の収録作品の表示と、書籍一覧の作品数が変わるため）
     */
    function invalidateBook() {
        queryClient.invalidateQueries({ queryKey: bookKeys.detail(work.bookId) });
        queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
    }

    // 削除リクエスト
    const deleteMutation = useDeleteWorkMutation({
        workId,
        onSuccess: (data) => {
            // 作品詳細（削除済みの作品も取得できるため、取り直しても NotFound にならない）と、
            // 書籍詳細の収録作品と、書籍一覧の作品数を取り直す
            queryClient.invalidateQueries({ queryKey: workKeys.detail(workId) });
            invalidateBook();
            toast.success(data.message);
            appGoBack(paths.bookDetail.getHref(work.bookId));
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });
    // 復元リクエスト（作品詳細に留まるため、表示中の作品詳細を取り直す）
    const restoreMutation = useRestoreWorkMutation({
        workId,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: workKeys.detail(workId) });
            invalidateBook();
            toast.success(data.message);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });
    // 完全削除に成功したか（画面を離れるときに、作品詳細のキャッシュを消すかの判定に使う）
    const isHardDeletedRef = useRef(false);

    useEffect(() => {
        return () => {
            // 同じ URL を開き直したときに、キャッシュに残った作品が表示され続けないよう、画面を離れた後に消す
            // （戻る遷移は画面の切り替えが後から起きるため、成功時に消すと、表示中の画面が取り直して 404 になり NotFound が出る）
            if (isHardDeletedRef.current) {
                queryClient.removeQueries({ queryKey: workKeys.detail(workId) });
            }
        };
    }, [queryClient, workId]);

    // 完全削除リクエスト
    const hardDeleteMutation = useHardDeleteWorkMutation({
        workId,
        onSuccess: (data) => {
            isHardDeletedRef.current = true;
            invalidateBook();
            toast.success(data.message);
            appGoBack(paths.bookDetail.getHref(work.bookId));
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });

    /**
     * 作品を収録している書籍の詳細へ戻る
     */
    function goBack() {
        appGoBack(paths.bookDetail.getHref(work.bookId));
    }

    /**
     * 削除確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickDelete() {
        setErrMessage(``);
        deleteDialog.on();
    }

    /**
     * 作品を削除する（確認ダイアログで「削除」を押したとき）
     */
    function confirmDelete() {
        deleteDialog.off();
        deleteMutation.mutate({ updatedAt: work.updatedAt });
    }

    /**
     * 復元の確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickRestore() {
        setErrMessage(``);
        restoreDialog.on();
    }

    /**
     * 作品を復元する（確認ダイアログで「復元」を押したとき）
     */
    function confirmRestore() {
        restoreDialog.off();
        restoreMutation.mutate({ updatedAt: work.updatedAt });
    }

    /**
     * 完全削除の確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickHardDelete() {
        setErrMessage(``);
        hardDeleteDialog.on();
    }

    /**
     * 作品を完全に削除する（確認ダイアログで「完全に削除」を押したとき）
     */
    function confirmHardDelete() {
        hardDeleteDialog.off();
        hardDeleteMutation.mutate({ updatedAt: work.updatedAt });
    }

    /**
     * 編集モードへ切り替える
     */
    function startEdit() {
        setMode('edit');
    }

    /**
     * 閲覧モードへ戻す（編集のキャンセル・保存の成功のどちらからも呼ばれる）
     */
    function returnToView() {
        setMode('view');
    }

    return {
        mode,
        onStartEdit: startEdit,
        onReturnToView: returnToView,
        workId,
        title: work.title,
        icon: work.icon ?? DEFAULT_ICON,
        bookTitle: work.bookTitle,
        updatedAt: getFormatDatetime(new Date(work.updatedAt), 'yyyy/MM/dd'),
        isDeleted: work.deleteFlg,
        errMessage,
        isLoading: deleteMutation.isPending || restoreMutation.isPending || hardDeleteMutation.isPending,
        onBack: goBack,
        isContentCopyDialogOpen: contentCopyDialog.flag,
        onClickContentCopy: contentCopyDialog.on,
        onCloseContentCopy: contentCopyDialog.off,
        isDeleteDialogOpen: deleteDialog.flag,
        onClickDelete: clickDelete,
        onCancelDelete: deleteDialog.off,
        onConfirmDelete: confirmDelete,
        isRestoreDialogOpen: restoreDialog.flag,
        onClickRestore: clickRestore,
        onCancelRestore: restoreDialog.off,
        onConfirmRestore: confirmRestore,
        isHardDeleteDialogOpen: hardDeleteDialog.flag,
        onClickHardDelete: clickHardDelete,
        onCancelHardDelete: hardDeleteDialog.off,
        onConfirmHardDelete: confirmHardDelete,
    };
}
