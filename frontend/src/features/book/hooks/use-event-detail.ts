import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { getFormatDatetime } from '@/utils/date-util';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDeleteEventMutation } from '../api/delete-event';
import { useEvent } from '../api/get-event';
import { useHardDeleteEventMutation } from '../api/hard-delete-event';
import { eventKeys } from '../api/query-key';
import { useRestoreEventMutation } from '../api/restore-event';
import { EMPTY_VALUE } from '../constants/empty-value';

type ModeType = 'view' | 'edit';

/**
 * 出来事詳細の状態と操作（閲覧・編集モードの切り替え、削除・復元・完全削除を含む）をまとめる
 * @returns 出来事詳細に表示する値と、操作のイベントハンドラ
 */
export function useEventDetail() {

    const { eventId } = useParams();
    if (!eventId) {
        throw new Error('eventId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    const queryClient = useQueryClient();
    // 閲覧・編集モード（URL は変えない）
    const [mode, setMode] = useState<ModeType>('view');
    // エラーメッセージ
    const [errMessage, setErrMessage] = useState(``);
    // 削除確認ダイアログの開閉
    const deleteDialog = useSwitch();
    // 復元の確認ダイアログの開閉
    const restoreDialog = useSwitch();
    // 完全削除の確認ダイアログの開閉
    const hardDeleteDialog = useSwitch();
    // 出来事詳細（取得中は呼び出し元で中断される）
    const event = useEvent(eventId).data.data;
    // 戻る先の出来事タブのパス（戻る・削除の後・完全削除の後で使う。出来事詳細の URL には作品 ID が入らないため、取得した出来事の作品 ID から作る）
    const workEventsHref = paths.workEvents.getHref(event.workId);

    // 削除リクエスト（出来事タブの一覧は開いたときに取り直される）
    const deleteMutation = useDeleteEventMutation({
        eventId,
        onSuccess: (data) => {
            toast.success(data.message);
            appGoBack(workEventsHref);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });
    // 復元リクエスト（出来事詳細に留まるため、表示中の出来事詳細を取り直す）
    const restoreMutation = useRestoreEventMutation({
        eventId,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: eventKeys.detail(eventId) });
            toast.success(data.message);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });
    // 完全削除に成功したか（画面を離れるときに、出来事詳細のキャッシュを消すかの判定に使う）
    const isHardDeletedRef = useRef(false);

    useEffect(() => {
        return () => {
            // 同じ URL を開き直したときに、キャッシュに残った出来事が表示され続けないよう、画面を離れた後に消す
            // （戻る遷移は画面の切り替えが後から起きるため、成功時に消すと、表示中の画面が取り直して 404 になり NotFound が出る）
            if (isHardDeletedRef.current) {
                queryClient.removeQueries({ queryKey: eventKeys.detail(eventId) });
            }
        };
    }, [queryClient, eventId]);

    // 完全削除リクエスト
    const hardDeleteMutation = useHardDeleteEventMutation({
        eventId,
        onSuccess: (data) => {
            isHardDeletedRef.current = true;
            toast.success(data.message);
            appGoBack(workEventsHref);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });

    /**
     * 一つ前の画面へ戻る（履歴がない場合は出来事タブへ移る）
     */
    function goBack() {
        appGoBack(workEventsHref);
    }

    /**
     * 削除確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickDelete() {
        setErrMessage(``);
        deleteDialog.on();
    }

    /**
     * 出来事を削除する（確認ダイアログで「削除」を押したとき）
     */
    function confirmDelete() {
        deleteDialog.off();
        deleteMutation.mutate();
    }

    /**
     * 復元の確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickRestore() {
        setErrMessage(``);
        restoreDialog.on();
    }

    /**
     * 出来事を復元する（確認ダイアログで「復元」を押したとき）
     */
    function confirmRestore() {
        restoreDialog.off();
        restoreMutation.mutate();
    }

    /**
     * 完全削除の確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickHardDelete() {
        setErrMessage(``);
        hardDeleteDialog.on();
    }

    /**
     * 出来事を完全に削除する（確認ダイアログで「完全に削除」を押したとき）
     */
    function confirmHardDelete() {
        hardDeleteDialog.off();
        hardDeleteMutation.mutate();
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
        workTitle: event.workTitle,
        updatedAt: getFormatDatetime(new Date(event.updatedAt), 'yyyy/MM/dd'),
        isDeleted: event.deleteFlg,
        occurredTiming: event.occurredTiming ?? EMPTY_VALUE,
        content: event.content,
        errMessage,
        isLoading: deleteMutation.isPending || restoreMutation.isPending || hardDeleteMutation.isPending,
        onBack: goBack,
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
