import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { getFormatDatetime } from '@/utils/date-util';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDeleteWorkMutation } from '../api/delete-work';
import { useWork } from '../api/get-work';
import { bookKeys, workKeys } from '../api/query-key';

// アイコンが論理削除されているときに表示する絵文字（書籍詳細と同じ）
const DEFAULT_ICON = '📖';

type ModeType = 'view' | 'edit';

/**
 * 作品詳細の共通レイアウト（戻る・見出し・タブ・閲覧・編集モードの切り替え・作品の削除）の状態と操作をまとめる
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
    // 削除確認ダイアログの開閉
    const deleteDialog = useSwitch();
    // 作品詳細（取得中は呼び出し元で中断される）
    const work = useWork(workId).data.data;

    // 削除リクエスト
    const deleteMutation = useDeleteWorkMutation({
        workId,
        onSuccess: (data) => {
            // 作品詳細（削除済みの作品も取得できるため、取り直しても NotFound にならない）と、
            // 書籍詳細の収録作品と、書籍一覧の作品数を取り直す
            queryClient.invalidateQueries({ queryKey: workKeys.detail(workId) });
            queryClient.invalidateQueries({ queryKey: bookKeys.detail(work.bookId) });
            queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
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
     * 削除確認ダイアログを開く（前回の削除のエラーは消す）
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
        isLoading: deleteMutation.isPending,
        onBack: goBack,
        isDeleteDialogOpen: deleteDialog.flag,
        onClickDelete: clickDelete,
        onCancelDelete: deleteDialog.off,
        onConfirmDelete: confirmDelete,
    };
}
