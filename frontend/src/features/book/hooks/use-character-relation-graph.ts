import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { type Edge, type Node, useReactFlow } from '@xyflow/react';
import { type MouseEvent, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCharacterRelationGraphQuery } from '../api/get-character-relation-graph';
import { DEFAULT_CHARACTER_ICON } from '../constants/character-icon';
import { CHARACTER_RELATION_GRAPH_NODE_HEIGHT, CHARACTER_RELATION_GRAPH_NODE_WIDTH } from '../constants/character-relation-graph-size';
import { buildCharacterRelationGraph } from '../utils/build-character-relation-graph';
import { type CharacterRelationGraphSelectionType, getCharacterRelationGraphHighlight } from '../utils/get-character-relation-graph-highlight';
import { type CharacterRelationGraphPositionType, layoutCharacterRelationGraph } from '../utils/layout-character-relation-graph';

// 相関図の人物カード
export type CharacterRelationGraphNodeType = Node<{
    name: string;
    icon: string;
    occupation: string | null;
    // 選んだものとつながらないため、薄くするか
    isDimmed: boolean;
    isSelected: boolean;
}, 'character'>;

// 相関図の線（同じ向きの関係を1本にまとめたもの）
export type CharacterRelationGraphEdgeType = Edge<{
    // 線に添える関係名（同じ向きの関係が複数あれば、並べてつなぐ）
    label: string;
    sourceCenter: CharacterRelationGraphPositionType;
    targetCenter: CharacterRelationGraphPositionType;
    hasReverse: boolean;
    // 選んだものとつながらないため、薄くするか
    isDimmed: boolean;
    isSelected: boolean;
}, 'relation'>;

// 選んだ線の関係を「山田 は 佐藤 の 兄」の文で表示するための値
export type CharacterRelationGraphSentenceType = {
    id: string;
    characterName: string;
    targetCharacterName: string;
    relationName: string;
};

// 同じ向きの関係が複数あるときの、関係名の区切り
const RELATION_NAME_SEPARATOR = '、';
// 配置が見つからない人物の座標（配置の計算はすべての人物の座標を返すため、通常は使わない）
const ORIGIN: CharacterRelationGraphPositionType = { x: 0, y: 0 };

/**
 * カードの左上の座標から、カードの中心の座標を求める
 * @param position カードの左上の座標
 * @returns カードの中心の座標
 */
function toCenter(position: CharacterRelationGraphPositionType): CharacterRelationGraphPositionType {
    return {
        x: position.x + CHARACTER_RELATION_GRAPH_NODE_WIDTH / 2,
        y: position.y + CHARACTER_RELATION_GRAPH_NODE_HEIGHT / 2,
    };
}

/**
 * 人物相関図の画面（取得・人物や線の選択・強調・拡大縮小・戻る）の状態と操作をまとめる
 * 拡大・縮小・全体表示の操作に図の状態を使うため、図の Provider の中で呼ぶ
 * @returns 相関図の画面に表示する値と、操作のイベントハンドラ
 */
export function useCharacterRelationGraph() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 戻る先がないときに移動する関係タブのパス（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const workRelationsHref = paths.workRelations.getHref(workId);
    // 相関図の作品名・人物一覧・関係一覧（取得中は呼び出し元で中断される）
    const { workTitle, characters: characterList, relations: relationList } = useCharacterRelationGraphQuery(workId).data.data;
    // 拡大・縮小・全体表示の操作
    const reactFlow = useReactFlow();
    // 選んでいる人物・線
    const [selection, setSelection] = useState<CharacterRelationGraphSelectionType>(null);

    // 相関図に表示する人物と線（取得し直すまで同じため、選び直しのたびに作り直さない）
    const graph = useMemo(
        () => buildCharacterRelationGraph(characterList, relationList),
        [characterList, relationList],
    );
    // 人物カードの配置（計算が重いため、選び直しのたびに計算し直さない）
    const positions = useMemo(
        () => layoutCharacterRelationGraph(graph.characters.map((character) => character.id), graph.links),
        [graph],
    );

    // 強調して残す人物・線（null はすべて薄くしない）
    const highlight = getCharacterRelationGraphHighlight(graph.characters.map((character) => character.id), graph.links, selection);
    // 人物の ID ごとの名前（選んだ線の文に使う）
    const nameMap = new Map(graph.characters.map((character) => [character.id, character.name]));

    const nodes: CharacterRelationGraphNodeType[] = graph.characters.map((character) => ({
        id: character.id,
        type: 'character',
        position: positions.get(character.id) ?? ORIGIN,
        width: CHARACTER_RELATION_GRAPH_NODE_WIDTH,
        height: CHARACTER_RELATION_GRAPH_NODE_HEIGHT,
        data: {
            name: character.name,
            icon: character.icon ?? DEFAULT_CHARACTER_ICON,
            occupation: character.occupation,
            isDimmed: highlight !== null && !highlight.characterIds.has(character.id),
            isSelected: selection?.kind === 'character' && selection.id === character.id,
        },
    }));

    const edges: CharacterRelationGraphEdgeType[] = graph.links.map((link) => ({
        id: link.id,
        type: 'relation',
        source: link.sourceId,
        target: link.targetId,
        data: {
            label: link.relations.map((relation) => relation.relationName).join(RELATION_NAME_SEPARATOR),
            sourceCenter: toCenter(positions.get(link.sourceId) ?? ORIGIN),
            targetCenter: toCenter(positions.get(link.targetId) ?? ORIGIN),
            hasReverse: link.hasReverse,
            isDimmed: highlight !== null && !highlight.linkIds.has(link.id),
            isSelected: selection?.kind === 'link' && selection.id === link.id,
        },
    }));

    // 選んだ線の関係を、関係ごとに1文ずつ表示する値（線を選んでいなければ空）
    const selectedLink = selection?.kind === 'link'
        ? graph.links.find((link) => link.id === selection.id)
        : undefined;
    const selectedSentences: CharacterRelationGraphSentenceType[] = selectedLink
        ? selectedLink.relations.map((relation) => ({
            id: relation.id,
            characterName: nameMap.get(selectedLink.sourceId) ?? '',
            targetCharacterName: nameMap.get(selectedLink.targetId) ?? '',
            relationName: relation.relationName,
        }))
        : [];

    /**
     * 人物を選ぶ（その人物とつながる人物・線を残して、他を薄くする）
     * @param _event クリックのイベント
     * @param node 選んだ人物カード
     */
    function clickNode(_event: MouseEvent, node: CharacterRelationGraphNodeType) {
        setSelection({ kind: 'character', id: node.id });
    }

    /**
     * 線を選ぶ（その線と両端の2人を残して他を薄くし、関係を文で表示する）
     * @param _event クリックのイベント
     * @param edge 選んだ線
     */
    function clickEdge(_event: MouseEvent, edge: CharacterRelationGraphEdgeType) {
        setSelection({ kind: 'link', id: edge.id });
    }

    /**
     * 選んでいる人物・線を解除する
     */
    function clearSelection() {
        setSelection(null);
    }

    /**
     * 図を拡大する
     */
    function zoomIn() {
        void reactFlow.zoomIn();
    }

    /**
     * 図を縮小する
     */
    function zoomOut() {
        void reactFlow.zoomOut();
    }

    /**
     * 図の全体が収まるように表示する
     */
    function fitView() {
        void reactFlow.fitView();
    }

    /**
     * 前の画面（関係タブ）に戻る
     */
    function goBack() {
        appGoBack(workRelationsHref);
    }

    return {
        workTitle,
        hasCharacters: graph.characters.length > 0,
        hasRelations: graph.links.length > 0,
        nodes,
        edges,
        selectedSentences,
        onNodeClick: clickNode,
        onEdgeClick: clickEdge,
        onPaneClick: clearSelection,
        onZoomIn: zoomIn,
        onZoomOut: zoomOut,
        onFitView: fitView,
        onBack: goBack,
    };
}
