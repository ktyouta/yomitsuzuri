import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { NotFoundError } from '@/lib/errors';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCreateEventMutation, type CreateEventViolationType } from '../api/create-event';
import { useWork } from '../api/get-work';
import { eventKeys } from '../api/query-key';
import { toCreateEventRequestBody } from '../types/create-event-request-type';
import { getCreateEventDefaultValues, useCreateEventForm } from './use-create-event.form';

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type CreateEventErrorType = {
    message: string;
    violations: CreateEventViolationType[];
};

/**
 * 出来事の追加画面の状態と操作をまとめる
 * @returns 追加画面に表示する値と、操作のイベントハンドラ
 */
export function useCreateEvent() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 戻る先がないときに移動する出来事タブのパス（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const workEventsHref = paths.workEvents.getHref(workId);
    const queryClient = useQueryClient();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<CreateEventErrorType | null>(null);
    // フォーム
    const { register, handleSubmit, reset, formState: { errors } } = useCreateEventForm();
    // 出来事を追加する作品（取得中は呼び出し元で中断される）
    const work = useWork(workId).data.data;
    // クリア確認ダイアログの開閉
    const clearDialog = useSwitch();
    // 追加リクエスト
    const postMutation = useCreateEventMutation({
        workId,
        onSuccess: (data) => {
            // 出来事タブの一覧を取り直す
            queryClient.invalidateQueries({ queryKey: eventKeys.list(workId) });
            toast.success(data.message);
            appGoBack(workEventsHref);
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    // 削除済みの作品には出来事を追加できないため、存在しない作品と同じく NotFound にする（hooks の呼び出し順を変えないよう、すべての hooks の後で判定する）
    if (work.deleteFlg) {
        throw new NotFoundError();
    }

    /**
     * 出来事を追加する（前回の追加のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const handleConfirm = handleSubmit((data) => {
        setError(null);
        postMutation.mutate(toCreateEventRequestBody(data));
    }, () => {
        setError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /**
     * 前の画面（出来事タブ）に戻る
     */
    function goBack() {
        appGoBack(workEventsHref);
    }

    /**
     * 入力内容をクリアする（確認ダイアログで「クリア」を押したとき）
     */
    function confirmClear() {
        reset(getCreateEventDefaultValues());
        setError(null);
        clearDialog.off();
    }

    return {
        workTitle: work.title,
        error,
        register,
        errors,
        isLoading: postMutation.isPending,
        handleConfirm,
        onBack: goBack,
        isClearDialogOpen: clearDialog.flag,
        openClearDialog: clearDialog.on,
        closeClearDialog: clearDialog.off,
        confirmClear,
    };
}
