import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useEvent } from '../api/get-event';
import { eventKeys } from '../api/query-key';
import { useUpdateEventMutation, type UpdateEventViolationType } from '../api/update-event';
import { toUpdateEventFormValues, toUpdateEventRequestBody } from '../types/update-event-request-type';
import { useEventDetailEditForm } from './use-event-detail-edit.form';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type UpdateEventErrorType = {
    message: string;
    violations: UpdateEventViolationType[];
};

/**
 * 出来事詳細の編集モードの状態と操作をまとめる
 * @param props キャンセル・保存の成功時の処理
 * @returns 編集モードに表示する値と、操作のイベントハンドラ
 */
export function useEventDetailEdit(props: PropsType) {

    const { eventId } = useParams();
    if (!eventId) {
        throw new Error('eventId が指定されていません');
    }

    const queryClient = useQueryClient();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<UpdateEventErrorType | null>(null);
    // 編集する出来事（閲覧モードで取得済みの値を使う）
    const event = useEvent(eventId).data.data;
    // フォーム
    const { register, handleSubmit, formState: { errors } } = useEventDetailEditForm(toUpdateEventFormValues(event));
    // 更新リクエスト
    const updateMutation = useUpdateEventMutation({
        eventId,
        onSuccess: (data) => {
            // 保存後に表示する出来事詳細だけを取り直す（出来事タブの一覧は、開いたときに取り直される）
            queryClient.invalidateQueries({ queryKey: eventKeys.detail(eventId) });
            toast.success(data.message);
            props.onSaveSuccess();
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    /**
     * 出来事を保存する（前回の保存のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const save = handleSubmit((data) => {
        setError(null);
        updateMutation.mutate(toUpdateEventRequestBody(data));
    }, () => {
        setError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    return {
        error,
        register,
        errors,
        isLoading: updateMutation.isPending,
        onCancel: props.onCancel,
        onSave: save,
    };
}
