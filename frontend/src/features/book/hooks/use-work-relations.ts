import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { usePrefetchQuery, useQueryClient } from '@tanstack/react-query';
import { type ChangeEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { type CharacterRelationListItemType, useCharacterRelations } from '../api/get-character-relations';
import { charactersQueryOptions } from '../api/get-characters';
import { characterRelationKeys } from '../api/query-key';
import { CHARACTER_UNSELECTED } from '../types/character-relation-request-type';
import { useCharacterOptions } from './use-character-options';
import { type CharacterRelationViewType, useCharacterRelationActions } from './use-character-relation-actions';

// 絞り込みの「すべての人物」の値（人物 ID と重ならない空文字）
const FILTER_ALL = '';

/**
 * 登場人物関係一覧の1件を、関係の行に表示する値にする
 * @param relation 登場人物関係一覧の1件
 * @returns 関係の行に表示する値
 */
function toRelationView(relation: CharacterRelationListItemType): CharacterRelationViewType {
    return {
        id: relation.id,
        characterId: relation.characterId,
        characterName: relation.characterName,
        targetCharacterId: relation.targetCharacterId,
        targetCharacterName: relation.targetCharacterName,
        relationName: relation.relationName,
        isDeleted: relation.deleteFlg,
    };
}

/**
 * 作品詳細の関係タブ（一覧・人物での絞り込み・追加・編集・削除・復元・完全削除・人物相関図への移動）の状態と操作をまとめる
 * @returns 関係タブに表示する値と、操作のイベントハンドラ
 */
export function useWorkRelations() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    const queryClient = useQueryClient();
    // 画面遷移
    const { appNavigate } = useAppNavigation();
    // 人物相関図のパス（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const relationGraphHref = paths.relationGraph.getHref(workId);
    // 絞り込み・ダイアログの人物の候補の取得を、関係の一覧の取得と並行して始める（一覧の取得を待ってから候補の取得が始まらないため）
    usePrefetchQuery(charactersQueryOptions(workId));
    // 絞り込む人物の ID（「すべての人物」は空文字）
    const [filterCharacterId, setFilterCharacterId] = useState(FILTER_ALL);
    // 登場人物関係一覧（取得中は呼び出し元で中断される）
    const relations = useCharacterRelations(workId).data.data.list.map(toRelationView);
    // 作品の削除されていない人物の選択肢
    const characterOptions = useCharacterOptions(workId);
    // 絞り込みの選択肢（「すべての人物」は選び直せるよう、選べる選択肢として先頭に置く。スマホではラベルを出さないため、文言だけで人物を選ぶ欄だと分かるようにする）
    const filterOptions = [
        { value: FILTER_ALL, label: 'すべての人物' },
        ...characterOptions,
    ];
    // 絞り込み後の関係（選んだ人物が人物または相手である関係）
    const filteredRelations = filterCharacterId === FILTER_ALL
        ? relations
        : relations.filter((relation) => relation.characterId === filterCharacterId || relation.targetCharacterId === filterCharacterId);
    // 関係の一覧のキー（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const relationListKey = characterRelationKeys.list(workId);

    /**
     * 関係が変わったときに、関係の一覧を取り直す
     */
    function refetchRelations() {
        queryClient.invalidateQueries({ queryKey: relationListKey });
    }

    // 関係の行の操作
    const actions = useCharacterRelationActions({ onChanged: refetchRelations });

    /**
     * 絞り込む人物を変える
     * @param e 選択欄の変更イベント
     */
    function changeFilter(e: ChangeEvent<HTMLSelectElement>) {
        setFilterCharacterId(e.target.value);
    }

    /**
     * 追加ダイアログを開く（人物は選ばない状態にする）
     */
    function clickAddRelation() {
        actions.onClickAdd(CHARACTER_UNSELECTED);
    }

    /**
     * 人物相関図に移る
     */
    function clickGraph() {
        appNavigate(relationGraphHref);
    }

    return {
        workId,
        relations: filteredRelations,
        hasRelations: relations.length > 0,
        filterCharacterId,
        filterOptions,
        onChangeFilter: changeFilter,
        errMessage: actions.errMessage,
        isLoading: actions.isLoading,
        openedMenuRelationId: actions.openedMenuRelationId,
        onOpenMenu: actions.onOpenMenu,
        onCloseMenu: actions.onCloseMenu,
        onClickAddRelation: clickAddRelation,
        onClickGraph: clickGraph,
        onClickEdit: actions.onClickEdit,
        onClickDelete: actions.onClickDelete,
        onClickRestore: actions.onClickRestore,
        onClickHardDelete: actions.onClickHardDelete,
        confirmKind: actions.confirmKind,
        onCancelConfirm: actions.onCancelConfirm,
        onConfirm: actions.onConfirm,
        dialogTarget: actions.dialogTarget,
        onCloseDialog: actions.onCloseDialog,
        onSaved: refetchRelations,
    };
}
