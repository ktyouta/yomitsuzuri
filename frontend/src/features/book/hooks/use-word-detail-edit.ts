import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useWord } from '../api/get-word';
import { wordKeys } from '../api/query-key';
import { useUpdateWordMutation, type UpdateWordViolationType } from '../api/update-word';
import { toUpdateWordFormValues, toUpdateWordRequestBody } from '../types/update-word-request-type';
import { useWordDetailEditForm } from './use-word-detail-edit.form';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type UpdateWordErrorType = {
    message: string;
    violations: UpdateWordViolationType[];
};

/**
 * ワード詳細の編集モードの状態と操作をまとめる
 * @param props キャンセル・保存の成功時の処理
 * @returns 編集モードに表示する値と、操作のイベントハンドラ
 */
export function useWordDetailEdit(props: PropsType) {

    const { wordId } = useParams();
    if (!wordId) {
        throw new Error('wordId が指定されていません');
    }

    const queryClient = useQueryClient();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<UpdateWordErrorType | null>(null);
    // 編集する気になるワード（閲覧モードで取得済みの値を使う）
    const word = useWord(wordId).data.data;
    // フォーム
    const { register, handleSubmit, formState: { errors } } = useWordDetailEditForm(toUpdateWordFormValues(word));
    // 更新リクエスト
    const updateMutation = useUpdateWordMutation({
        wordId,
        onSuccess: (data) => {
            // 保存後に表示するワード詳細だけを取り直す（ワードタブの一覧は、開いたときに取り直される）
            queryClient.invalidateQueries({ queryKey: wordKeys.detail(wordId) });
            toast.success(data.message);
            props.onSaveSuccess();
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    /**
     * 気になるワードを保存する（前回の保存のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const save = handleSubmit((data) => {
        setError(null);
        updateMutation.mutate(toUpdateWordRequestBody(data));
    }, () => {
        setError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    return {
        text: word.text,
        error,
        register,
        errors,
        isLoading: updateMutation.isPending,
        onCancel: props.onCancel,
        onSave: save,
    };
}
