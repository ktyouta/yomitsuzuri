import { useState } from 'react';
import { toast } from 'react-toastify';
import { type CharacterRelationViolationType, useCreateCharacterRelationMutation } from '../api/create-character-relation';
import { useUpdateCharacterRelationMutation } from '../api/update-character-relation';
import { CHARACTER_UNSELECTED, type CharacterRelationFormType, toCharacterRelationRequestBody } from '../types/character-relation-request-type';
import { useCharacterOptions } from './use-character-options';
import { useCharacterRelationDialogForm } from './use-character-relation-dialog.form';

// 追加・編集ダイアログで扱う関係（追加は選んだ状態にする人物、編集は対象の関係の今の値）
export type CharacterRelationDialogTargetType =
    | { mode: 'create'; characterId: string }
    | { mode: 'edit'; relationId: string; characterId: string; targetCharacterId: string; relationName: string };

// ダイアログの中に出すエラー（メッセージと、API が返した入力エラーの明細）
export type CharacterRelationDialogErrorType = {
    message: string;
    violations: CharacterRelationViolationType[];
};

type PropsType = {
    workId: string;
    target: CharacterRelationDialogTargetType;
    // 保存に成功したときの処理（表示している一覧の取り直しなど、画面ごとに違う処理）
    onSaved: () => void;
    onClose: () => void;
};

// 人物・相手の選択欄の「未選択」の表示
const CHARACTER_UNSELECTED_LABEL = '選択してください';

/**
 * 追加・編集ダイアログの対象を、フォームの初期値にする
 * @param target 追加・編集ダイアログで扱う関係
 * @returns フォームの初期値（追加の相手・関係名は空）
 */
function toFormValues(target: CharacterRelationDialogTargetType): CharacterRelationFormType {
    if (target.mode === 'create') {
        return { characterId: target.characterId, targetCharacterId: CHARACTER_UNSELECTED, relationName: '' };
    }
    return { characterId: target.characterId, targetCharacterId: target.targetCharacterId, relationName: target.relationName };
}

/**
 * 登場人物関係の追加・編集ダイアログの状態と操作をまとめる（人物詳細・関係タブで共通）
 * @param props 作品 ID・追加・編集の対象・保存の成功時と閉じるときの処理
 * @returns ダイアログに表示する値と、操作のイベントハンドラ
 */
export function useCharacterRelationDialog(props: PropsType) {

    // ダイアログの中に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<CharacterRelationDialogErrorType | null>(null);
    // フォーム（ダイアログを開くたびに作り直されるため、初期値は開いたときの対象から決まる）
    const { register, handleSubmit, formState: { errors } } = useCharacterRelationDialogForm(toFormValues(props.target));
    // 作品の削除されていない人物の選択肢
    const options = useCharacterOptions(props.workId);
    // 人物・相手の選択欄の選択肢（先頭の「選択してください」は、選び直せるよう選べる選択肢として置く）
    const characterOptions = [
        { value: CHARACTER_UNSELECTED, label: CHARACTER_UNSELECTED_LABEL },
        ...options,
    ];

    /**
     * 保存に成功したときの処理（追加・更新で共通）
     * @param message API が返したメッセージ
     */
    function handleSuccess(message: string) {
        toast.success(message);
        props.onSaved();
        props.onClose();
    }

    /**
     * 保存に失敗したときの処理（追加・更新で共通）
     * @param message API が返したメッセージ
     * @param violations API が返した入力エラーの明細
     */
    function handleError(message: string, violations?: CharacterRelationViolationType[]) {
        setError({ message, violations: violations ?? [] });
    }

    // 追加リクエスト
    const createMutation = useCreateCharacterRelationMutation({
        workId: props.workId,
        onSuccess: (data) => handleSuccess(data.message),
        onError: handleError,
    });
    // 更新リクエスト
    const updateMutation = useUpdateCharacterRelationMutation({
        onSuccess: (data) => handleSuccess(data.message),
        onError: handleError,
    });

    /**
     * 関係を保存する（追加・編集の対象に応じて、追加か更新を行う。前回の保存のエラーは消す）
     */
    const save = handleSubmit((data) => {
        setError(null);
        const json = toCharacterRelationRequestBody(data);
        if (props.target.mode === 'create') {
            createMutation.mutate(json);
            return;
        }
        updateMutation.mutate({ relationId: props.target.relationId, json });
    }, () => {
        setError(null);
    });

    return {
        title: props.target.mode === 'create' ? '関係を追加' : '関係を編集',
        error,
        register,
        errors,
        characterOptions,
        isSaving: createMutation.isPending || updateMutation.isPending,
        onSave: save,
        onClose: props.onClose,
    };
}
