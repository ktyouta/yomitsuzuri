import { useIcons } from '@/app/api/get-icons';
import { useSwitch } from '@/hooks/use-switch';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useWork } from '../api/get-work';
import { bookKeys, workKeys } from '../api/query-key';
import { useUpdateWorkMutation, type UpdateWorkViolationType } from '../api/update-work';
import { toUpdateWorkFormValues, toUpdateWorkRequestBody } from '../types/update-work-request-type';
import { useWorkDetailEditForm } from './use-work-detail-edit.form';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type UpdateWorkErrorType = {
    message: string;
    violations: UpdateWorkViolationType[];
};

/**
 * 作品詳細の編集モードの状態と操作をまとめる
 * @param props キャンセル・保存の成功時の処理
 * @returns 編集モードに表示する値と、操作のイベントハンドラ
 */
export function useWorkDetailEdit(props: PropsType) {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    const queryClient = useQueryClient();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<UpdateWorkErrorType | null>(null);
    // 編集する作品（閲覧モードで取得済みの値を使う）
    const work = useWork(workId).data.data;
    // 他の画面での更新の検出に使う更新日時（フォームの初期値と同じ時点の値に固定する。
    // 編集中に作品が取り直されて新しい更新日時を送ると、古い値から編集した内容で他の画面の更新を上書きしてしまうため）
    const [baseUpdatedAt] = useState(work.updatedAt);
    // フォーム
    const { register, handleSubmit, control, setValue, formState: { errors } } = useWorkDetailEditForm(toUpdateWorkFormValues(work));
    // アイコンの候補（取得中は呼び出し元で中断される）
    const icons = useIcons().data.data.list;
    // アイコン選択ダイアログの開閉
    const iconDialog = useSwitch();
    // 選択中のアイコン ID
    const selectedIconId = useWatch({ control, name: 'iconId' });
    // 更新リクエスト
    const updateMutation = useUpdateWorkMutation({
        workId,
        onSuccess: (data) => {
            // 作品詳細（見出し・概要タブ）と、書籍詳細の収録作品を取り直す
            queryClient.invalidateQueries({ queryKey: workKeys.detail(workId) });
            queryClient.invalidateQueries({ queryKey: bookKeys.detail(work.bookId) });
            toast.success(data.message);
            props.onSaveSuccess();
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    // 選択中のアイコンの絵文字（候補にない ID の場合は undefined）
    const selectedIconEmoji = icons.find((icon) => icon.id === selectedIconId)?.emoji;

    /**
     * 作品を保存する（前回の保存のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const save = handleSubmit((data) => {
        setError(null);
        updateMutation.mutate(toUpdateWorkRequestBody(data, baseUpdatedAt));
    }, () => {
        setError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /**
     * アイコンを選んでダイアログを閉じる
     * @param iconId 選んだアイコンの ID
     */
    function selectIcon(iconId: number) {
        setValue('iconId', iconId);
        iconDialog.off();
    }

    return {
        title: work.title,
        error,
        register,
        errors,
        isLoading: updateMutation.isPending,
        onCancel: props.onCancel,
        onSave: save,
        icons,
        selectedIconId,
        selectedIconEmoji,
        isIconDialogOpen: iconDialog.flag,
        openIconDialog: iconDialog.on,
        closeIconDialog: iconDialog.off,
        selectIcon,
    };
}
