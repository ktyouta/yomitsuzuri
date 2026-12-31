import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { getFormatDatetime } from '@/utils/date-util';
import { usePrefetchQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDeleteCharacterMutation } from '../api/delete-character';
import { type CharacterRelationType, useCharacter } from '../api/get-character';
import { characterIconsQueryOptions } from '../api/get-character-icons';
import { charactersQueryOptions } from '../api/get-characters';
import { gendersQueryOptions } from '../api/get-genders';
import { useHardDeleteCharacterMutation } from '../api/hard-delete-character';
import { characterKeys } from '../api/query-key';
import { useRestoreCharacterMutation } from '../api/restore-character';
import { EMPTY_VALUE } from '@/constants/empty-value';
import { DEFAULT_CHARACTER_ICON } from '../constants/character-icon';
import { type CharacterRelationViewType, useCharacterRelationActions } from './use-character-relation-actions';

type ModeType = 'view' | 'edit';

/**
 * 人物詳細の関係を、関係の行に表示する値にする
 * @param relation 人物詳細の関係の1件
 * @returns 関係の行に表示する値（人物詳細は削除済みの関係を返さないため、削除済みにはならない）
 */
function toRelationView(relation: CharacterRelationType): CharacterRelationViewType {
    return {
        id: relation.id,
        characterId: relation.characterId,
        characterName: relation.characterName,
        targetCharacterId: relation.targetCharacterId,
        targetCharacterName: relation.targetCharacterName,
        relationName: relation.relationName,
        isDeleted: false,
    };
}

/**
 * 人物詳細の状態と操作（閲覧・編集モードの切り替え、削除・復元・完全削除、関係の追加・編集・削除を含む）をまとめる
 * @returns 人物詳細に表示する値と、操作のイベントハンドラ
 */
export function useCharacterDetail() {

    const { characterId } = useParams();
    if (!characterId) {
        throw new Error('characterId が指定されていません');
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
    // 編集モードで使う性別・アイコンの候補の取得を、登場人物の取得と同時に始める（編集モードに入ったときに、読み込み中の表示に切り替わらないようにするため）
    usePrefetchQuery(gendersQueryOptions);
    usePrefetchQuery(characterIconsQueryOptions);
    // 登場人物詳細（取得中は呼び出し元で中断される）
    const character = useCharacter(characterId).data.data;
    // 戻る先の人物タブのパス（戻る・削除の後・完全削除の後で使う）
    const workCharactersHref = paths.workCharacters.getHref(character.workId);
    // 関係の追加・編集ダイアログの人物の候補の取得を、ダイアログを開く前に始める（開いたときに読み込み中の表示を出さないため）
    usePrefetchQuery(charactersQueryOptions(character.workId));
    // 関係の行の操作（関係が変わったら、表示している人物詳細を取り直す。関係タブの一覧は、開いたときに取り直される）
    const relationActions = useCharacterRelationActions({ onChanged: refetchCharacter });

    // 削除リクエスト（削除した人物は人物タブに薄いカードで表示される。人物タブの一覧は開いたときに取り直される）
    const deleteMutation = useDeleteCharacterMutation({
        characterId,
        onSuccess: (data) => {
            toast.success(data.message);
            appGoBack(workCharactersHref);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });
    // 復元リクエスト（人物詳細に留まるため、表示中の人物詳細を取り直す）
    const restoreMutation = useRestoreCharacterMutation({
        characterId,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: characterKeys.detail(characterId) });
            toast.success(data.message);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });
    // 完全削除に成功したか（画面を離れるときに、人物詳細のキャッシュを消すかの判定に使う）
    const isHardDeletedRef = useRef(false);

    useEffect(() => {
        return () => {
            // 同じ URL を開き直したときに、キャッシュに残った人物が表示され続けないよう、画面を離れた後に消す
            // （戻る遷移は画面の切り替えが後から起きるため、成功時に消すと、表示中の画面が取り直して 404 になり NotFound が出る）
            if (isHardDeletedRef.current) {
                queryClient.removeQueries({ queryKey: characterKeys.detail(characterId) });
            }
        };
    }, [queryClient, characterId]);

    // 完全削除リクエスト
    const hardDeleteMutation = useHardDeleteCharacterMutation({
        characterId,
        onSuccess: (data) => {
            isHardDeletedRef.current = true;
            toast.success(data.message);
            appGoBack(workCharactersHref);
        },
        onError: (message) => {
            setErrMessage(message);
        },
    });

    /**
     * 人物が属する作品の人物タブへ戻る
     */
    function goBack() {
        appGoBack(workCharactersHref);
    }

    /**
     * 削除確認ダイアログを開く（前回の操作のエラーは消す）
     */
    function clickDelete() {
        setErrMessage(``);
        deleteDialog.on();
    }

    /**
     * 人物を削除する（確認ダイアログで「削除」を押したとき）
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
     * 人物を復元する（確認ダイアログで「復元」を押したとき）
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
     * 人物を完全に削除する（確認ダイアログで「完全に削除」を押したとき）
     */
    function confirmHardDelete() {
        hardDeleteDialog.off();
        hardDeleteMutation.mutate();
    }

    /**
     * 表示している人物詳細を取り直す（関係の保存・削除の成功時）
     */
    function refetchCharacter() {
        queryClient.invalidateQueries({ queryKey: characterKeys.detail(character.id) });
    }

    /**
     * 関係の追加ダイアログを、人物に表示中の人物を選んだ状態で開く
     */
    function clickAddRelation() {
        relationActions.onClickAdd(character.id);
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
        name: character.name,
        icon: character.icon ?? DEFAULT_CHARACTER_ICON,
        workTitle: character.workTitle,
        updatedAt: getFormatDatetime(new Date(character.updatedAt), 'yyyy/MM/dd'),
        isDeleted: character.deleteFlg,
        age: character.age ?? EMPTY_VALUE,
        // 性別のマスタが削除済みのときは表示名が null で返るため、ID ではなく表示名で未設定を判定する
        gender: character.genderLabel ?? EMPTY_VALUE,
        occupation: character.occupation ?? EMPTY_VALUE,
        characteristic: character.characteristic ?? EMPTY_VALUE,
        memo: character.memo ?? EMPTY_VALUE,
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
        workId: character.workId,
        relations: character.relations.map(toRelationView),
        relationErrMessage: relationActions.errMessage,
        isRelationLoading: relationActions.isLoading,
        openedMenuRelationId: relationActions.openedMenuRelationId,
        onOpenRelationMenu: relationActions.onOpenMenu,
        onCloseRelationMenu: relationActions.onCloseMenu,
        onClickAddRelation: clickAddRelation,
        onClickEditRelation: relationActions.onClickEdit,
        onClickDeleteRelation: relationActions.onClickDelete,
        onClickRestoreRelation: relationActions.onClickRestore,
        onClickHardDeleteRelation: relationActions.onClickHardDelete,
        relationConfirmKind: relationActions.confirmKind,
        onCancelRelationConfirm: relationActions.onCancelConfirm,
        onConfirmRelation: relationActions.onConfirm,
        relationDialogTarget: relationActions.dialogTarget,
        onCloseRelationDialog: relationActions.onCloseDialog,
        onRelationSaved: refetchCharacter,
    };
}
