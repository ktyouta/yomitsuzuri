import { useSwitch } from '@/hooks/use-switch';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCharacter } from '../api/get-character';
import { useCharacterIcons } from '../api/get-character-icons';
import { characterKeys } from '../api/query-key';
import { useUpdateCharacterMutation, type UpdateCharacterViolationType } from '../api/update-character';
import { DEFAULT_CHARACTER_ICON } from '../constants/character-icon';
import { toUpdateCharacterFormValues, toUpdateCharacterRequestBody } from '../types/update-character-request-type';
import { useCharacterDetailEditForm } from './use-character-detail-edit.form';
import { useGenderOptions } from './use-gender-options';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type UpdateCharacterErrorType = {
    message: string;
    violations: UpdateCharacterViolationType[];
};

/**
 * 人物詳細の編集モードの状態と操作をまとめる
 * @param props キャンセル・保存の成功時の処理
 * @returns 編集モードに表示する値と、操作のイベントハンドラ
 */
export function useCharacterDetailEdit(props: PropsType) {

    const { characterId } = useParams();
    if (!characterId) {
        throw new Error('characterId が指定されていません');
    }

    const queryClient = useQueryClient();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<UpdateCharacterErrorType | null>(null);
    // 編集する登場人物（閲覧モードで取得済みの値を使う）
    const character = useCharacter(characterId).data.data;
    // フォーム
    const { register, handleSubmit, control, setValue, formState: { errors } } = useCharacterDetailEditForm(toUpdateCharacterFormValues(character));
    // 性別の選択欄の選択肢（閲覧モードで取得を始めている）
    const genderOptions = useGenderOptions();
    // アイコンの候補（閲覧モードで取得を始めている）
    const icons = useCharacterIcons().data.data.list;
    // アイコン選択ダイアログの開閉
    const iconDialog = useSwitch();
    // 選択中のアイコン ID
    const selectedIconId = useWatch({ control, name: 'iconId' });
    // 更新リクエスト
    const updateMutation = useUpdateCharacterMutation({
        characterId,
        onSuccess: (data) => {
            // 保存後に表示する人物詳細だけを取り直す（人物一覧・他の人物の詳細は、開いたときに取り直される）
            queryClient.invalidateQueries({ queryKey: characterKeys.detail(characterId) });
            toast.success(data.message);
            props.onSaveSuccess();
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    // 選択中のアイコンの絵文字（候補にない ID の場合は既定のアイコン）
    const selectedIconEmoji = icons.find((icon) => icon.id === selectedIconId)?.emoji ?? DEFAULT_CHARACTER_ICON;

    /**
     * 登場人物を保存する（前回の保存のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const save = handleSubmit((data) => {
        setError(null);
        updateMutation.mutate(toUpdateCharacterRequestBody(data));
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
        name: character.name,
        error,
        register,
        errors,
        genderOptions,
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
