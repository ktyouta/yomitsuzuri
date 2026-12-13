import { useState } from 'react';
import { toast } from 'react-toastify';
import { useDeleteCharacterRelationMutation } from '../api/delete-character-relation';
import { useHardDeleteCharacterRelationMutation } from '../api/hard-delete-character-relation';
import { useRestoreCharacterRelationMutation } from '../api/restore-character-relation';
import { type CharacterRelationDialogTargetType } from './use-character-relation-dialog';

// 関係の行に表示する値（人物詳細・関係タブで共通）
export type CharacterRelationViewType = {
    id: string;
    characterId: string;
    characterName: string;
    targetCharacterId: string;
    targetCharacterName: string;
    relationName: string;
    isDeleted: boolean;
};

// 確認ダイアログを出す操作の種類
export type CharacterRelationConfirmKindType = 'delete' | 'restore' | 'hardDelete';

// 確認ダイアログの対象（種類と関係は必ず一緒に変えるため、1つの状態にする）
type ConfirmTargetType = {
    kind: CharacterRelationConfirmKindType;
    relationId: string;
};

type PropsType = {
    // 削除・復元・完全削除に成功したときの処理（表示している一覧の取り直しなど、画面ごとに違う処理）
    onChanged: () => void;
};

/**
 * 登場人物関係の行の操作（メニュー・追加・編集ダイアログの開閉・削除・復元・完全削除）の状態と操作をまとめる（人物詳細・関係タブで共通）
 * @param props 削除・復元・完全削除の成功時の処理
 * @returns 関係の一覧に渡す値と、操作のイベントハンドラ
 */
export function useCharacterRelationActions(props: PropsType) {

    // メニューを開いている関係の ID（開いていなければ null）
    const [openedMenuRelationId, setOpenedMenuRelationId] = useState<string | null>(null);
    // 追加・編集ダイアログの対象（閉じていれば null）
    const [dialogTarget, setDialogTarget] = useState<CharacterRelationDialogTargetType | null>(null);
    // 確認ダイアログの対象（閉じていれば null）
    const [confirmTarget, setConfirmTarget] = useState<ConfirmTargetType | null>(null);
    // 削除・復元・完全削除のエラーメッセージ
    const [errMessage, setErrMessage] = useState(``);

    /**
     * 削除・復元・完全削除に成功したときの処理（3つで共通）
     * @param message API が返したメッセージ
     */
    function handleSuccess(message: string) {
        toast.success(message);
        props.onChanged();
    }

    // 削除リクエスト
    const deleteMutation = useDeleteCharacterRelationMutation({
        onSuccess: (data) => handleSuccess(data.message),
        onError: setErrMessage,
    });
    // 復元リクエスト
    const restoreMutation = useRestoreCharacterRelationMutation({
        onSuccess: (data) => handleSuccess(data.message),
        onError: setErrMessage,
    });
    // 完全削除リクエスト
    const hardDeleteMutation = useHardDeleteCharacterRelationMutation({
        onSuccess: (data) => handleSuccess(data.message),
        onError: setErrMessage,
    });

    /**
     * 関係の行のメニューを開く
     * @param relationId 関係 ID
     */
    function openMenu(relationId: string) {
        setOpenedMenuRelationId(relationId);
    }

    /**
     * 関係の行のメニューを閉じる
     */
    function closeMenu() {
        setOpenedMenuRelationId(null);
    }

    /**
     * 追加ダイアログを開く
     * @param characterId 人物に選んだ状態にする人物の ID（選ばない場合は CHARACTER_UNSELECTED）
     */
    function clickAdd(characterId: string) {
        setDialogTarget({ mode: 'create', characterId });
    }

    /**
     * 編集ダイアログを開く（メニューは閉じる）
     * @param relation 編集する関係
     */
    function clickEdit(relation: CharacterRelationViewType) {
        closeMenu();
        setDialogTarget({
            mode: 'edit',
            relationId: relation.id,
            characterId: relation.characterId,
            targetCharacterId: relation.targetCharacterId,
            relationName: relation.relationName,
        });
    }

    /**
     * 追加・編集ダイアログを閉じる
     */
    function closeDialog() {
        setDialogTarget(null);
    }

    /**
     * 確認ダイアログを開く（メニューは閉じ、前回の操作のエラーは消す）
     * @param kind 操作の種類
     * @param relationId 関係 ID
     */
    function openConfirm(kind: CharacterRelationConfirmKindType, relationId: string) {
        closeMenu();
        setErrMessage(``);
        setConfirmTarget({ kind, relationId });
    }

    /**
     * 確認ダイアログを閉じる
     */
    function cancelConfirm() {
        setConfirmTarget(null);
    }

    /**
     * 確認ダイアログで選んだ操作を実行する
     */
    function confirm() {
        if (!confirmTarget) {
            return;
        }
        setConfirmTarget(null);
        switch (confirmTarget.kind) {
            case 'delete':
                deleteMutation.mutate(confirmTarget.relationId);
                break;
            case 'restore':
                restoreMutation.mutate(confirmTarget.relationId);
                break;
            case 'hardDelete':
                hardDeleteMutation.mutate(confirmTarget.relationId);
                break;
        }
    }

    return {
        openedMenuRelationId,
        onOpenMenu: openMenu,
        onCloseMenu: closeMenu,
        dialogTarget,
        onClickAdd: clickAdd,
        onClickEdit: clickEdit,
        onCloseDialog: closeDialog,
        confirmKind: confirmTarget?.kind ?? null,
        onClickDelete: (relationId: string) => openConfirm('delete', relationId),
        onClickRestore: (relationId: string) => openConfirm('restore', relationId),
        onClickHardDelete: (relationId: string) => openConfirm('hardDelete', relationId),
        onCancelConfirm: cancelConfirm,
        onConfirm: confirm,
        errMessage,
        isLoading: deleteMutation.isPending || restoreMutation.isPending || hardDeleteMutation.isPending,
    };
}
