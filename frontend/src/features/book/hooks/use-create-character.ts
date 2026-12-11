import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { NotFoundError } from '@/lib/errors';
import { usePrefetchQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCreateCharacterMutation, type CreateCharacterViolationType } from '../api/create-character';
import { gendersQueryOptions, useGenders } from '../api/get-genders';
import { useWork } from '../api/get-work';
import { characterKeys } from '../api/query-key';
import { GENDER_UNSELECTED, toCreateCharacterRequestBody } from '../types/create-character-request-type';
import { getCreateCharacterDefaultValues, useCreateCharacterForm } from './use-create-character.form';

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type CreateCharacterErrorType = {
    message: string;
    violations: CreateCharacterViolationType[];
};

// 性別の選択欄の「未選択」の表示
const GENDER_UNSELECTED_LABEL = '未選択';

/**
 * 登場人物の追加画面の状態と操作をまとめる
 * @returns 追加画面に表示する値と、操作のイベントハンドラ
 */
export function useCreateCharacter() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 戻る先がないときに移動する人物タブのパス（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const workCharactersHref = paths.workCharacters.getHref(workId);
    const queryClient = useQueryClient();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<CreateCharacterErrorType | null>(null);
    // フォーム
    const { register, handleSubmit, reset, formState: { errors } } = useCreateCharacterForm();
    // 性別の取得を、作品の取得と同時に始める（作品の取得中は中断されて、後の useGenders が取得を始められないため）
    usePrefetchQuery(gendersQueryOptions);
    // 人物を追加する作品（取得中は呼び出し元で中断される）
    const work = useWork(workId).data.data;
    // 性別の候補
    const genders = useGenders().data.data.list;
    // 性別の選択欄の選択肢（先頭の「未選択」は、一度性別を選んだ後に選び直せるよう、選べる選択肢として置く）
    const genderOptions = [
        { value: GENDER_UNSELECTED, label: GENDER_UNSELECTED_LABEL },
        ...genders.map((gender) => ({ value: String(gender.id), label: gender.label })),
    ];
    // クリア確認ダイアログの開閉
    const clearDialog = useSwitch();
    // 追加リクエスト
    const postMutation = useCreateCharacterMutation({
        workId,
        onSuccess: (data) => {
            // 人物タブの一覧を取り直す
            queryClient.invalidateQueries({ queryKey: characterKeys.list(workId) });
            toast.success(data.message);
            appGoBack(workCharactersHref);
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    // 削除済みの作品には人物を追加できないため、存在しない作品と同じく NotFound にする（hooks の呼び出し順を変えないよう、すべての hooks の後で判定する）
    if (work.deleteFlg) {
        throw new NotFoundError();
    }

    /**
     * 人物を追加する（前回の追加のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const handleConfirm = handleSubmit((data) => {
        setError(null);
        postMutation.mutate(toCreateCharacterRequestBody(data));
    }, () => {
        setError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /**
     * 前の画面（人物タブ）に戻る
     */
    function goBack() {
        appGoBack(workCharactersHref);
    }

    /**
     * 入力内容をクリアする（確認ダイアログで「クリア」を押したとき）
     */
    function confirmClear() {
        reset(getCreateCharacterDefaultValues());
        setError(null);
        clearDialog.off();
    }

    return {
        workTitle: work.title,
        error,
        register,
        errors,
        genderOptions,
        isLoading: postMutation.isPending,
        handleConfirm,
        onBack: goBack,
        isClearDialogOpen: clearDialog.flag,
        openClearDialog: clearDialog.on,
        closeClearDialog: clearDialog.off,
        confirmClear,
    };
}
