import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { NotFoundError } from '@/lib/errors';
import { usePrefetchQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCreateCharacterMutation, type CreateCharacterViolationType } from '../api/create-character';
import { characterIconsQueryOptions, useCharacterIcons } from '../api/get-character-icons';
import { gendersQueryOptions } from '../api/get-genders';
import { useWork } from '../api/get-work';
import { characterKeys } from '../api/query-key';
import { DEFAULT_CHARACTER_ICON } from '../constants/character-icon';
import { toCreateCharacterRequestBody } from '../types/create-character-request-type';
import { getCreateCharacterDefaultValues, useCreateCharacterForm } from './use-create-character.form';
import { useGenderOptions } from './use-gender-options';

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type CreateCharacterErrorType = {
    message: string;
    violations: CreateCharacterViolationType[];
};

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
    const { register, handleSubmit, control, setValue, reset, formState: { errors } } = useCreateCharacterForm();
    // 性別・アイコンの取得を、作品の取得と同時に始める（作品の取得中は中断されて、後の useGenderOptions・useCharacterIcons が取得を始められないため）
    usePrefetchQuery(gendersQueryOptions);
    usePrefetchQuery(characterIconsQueryOptions);
    // 人物を追加する作品（取得中は呼び出し元で中断される）
    const work = useWork(workId).data.data;
    // 性別の選択欄の選択肢
    const genderOptions = useGenderOptions();
    // アイコンの候補
    const icons = useCharacterIcons().data.data.list;
    // アイコン選択ダイアログの開閉
    const iconDialog = useSwitch();
    // クリア確認ダイアログの開閉
    const clearDialog = useSwitch();
    // 選択中のアイコン ID
    const selectedIconId = useWatch({ control, name: 'iconId' });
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

    // 選択中のアイコンの絵文字（候補にない ID の場合は既定のアイコン）
    const selectedIconEmoji = icons.find((icon) => icon.id === selectedIconId)?.emoji ?? DEFAULT_CHARACTER_ICON;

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
     * アイコンを選んでダイアログを閉じる
     * @param iconId 選んだアイコンの ID
     */
    function selectIcon(iconId: number) {
        setValue('iconId', iconId);
        iconDialog.off();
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
        icons,
        selectedIconId,
        selectedIconEmoji,
        isIconDialogOpen: iconDialog.flag,
        openIconDialog: iconDialog.on,
        closeIconDialog: iconDialog.off,
        selectIcon,
        isClearDialogOpen: clearDialog.flag,
        openClearDialog: clearDialog.on,
        closeClearDialog: clearDialog.off,
        confirmClear,
    };
}
