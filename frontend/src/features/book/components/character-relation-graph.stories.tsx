import type { Meta, StoryObj } from '@storybook/react';
import { CHARACTER_RELATION_GRAPH_NODE_HEIGHT, CHARACTER_RELATION_GRAPH_NODE_WIDTH } from '../constants/character-relation-graph-size';
import { type CharacterRelationGraphEdgeType, type CharacterRelationGraphNodeType } from '../hooks/use-character-relation-graph';
import { buildCharacterRelationGraph } from '../utils/build-character-relation-graph';
import { layoutCharacterRelationGraph } from '../utils/layout-character-relation-graph';
import { CharacterRelationGraph } from './character-relation-graph';

const meta: Meta<typeof CharacterRelationGraph> = {
    title: 'features/book/character-relation-graph',
    component: CharacterRelationGraph,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex h-screen flex-col bg-canvas"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CharacterRelationGraph>;

// 表示を確かめるための人物（関係のない人物を含む）
const CHARACTERS = [
    { id: 'c1', name: '佐藤 健一', occupation: '探偵', deleteFlg: false },
    { id: 'c2', name: '山田 太郎', occupation: '医師', deleteFlg: false },
    { id: 'c3', name: '鈴木 花子', occupation: '記者', deleteFlg: false },
    { id: 'c4', name: '高橋 一郎', occupation: '会社社長', deleteFlg: false },
    { id: 'c5', name: '謎の男', occupation: null, deleteFlg: false },
];

// 表示を確かめるための関係（両方向の関係と、同じ向きの複数の関係を含む）
const RELATIONS = [
    { id: 'r1', characterId: 'c1', targetCharacterId: 'c2', relationName: '友人', deleteFlg: false },
    { id: 'r2', characterId: 'c2', targetCharacterId: 'c1', relationName: '依頼人', deleteFlg: false },
    { id: 'r3', characterId: 'c1', targetCharacterId: 'c3', relationName: '元同僚', deleteFlg: false },
    { id: 'r4', characterId: 'c3', targetCharacterId: 'c4', relationName: '姪', deleteFlg: false },
    { id: 'r5', characterId: 'c3', targetCharacterId: 'c4', relationName: '秘書', deleteFlg: false },
    { id: 'r6', characterId: 'c2', targetCharacterId: 'c4', relationName: '担当医', deleteFlg: false },
];

/**
 * 人物・関係から、図に渡す人物カードと線を作る（画面の状態と同じ形にする。何も選んでいない状態）
 * @param relations 関係
 * @returns 人物カードと線
 */
function createGraphProps(relations: typeof RELATIONS) {
    const graph = buildCharacterRelationGraph(CHARACTERS, relations);
    const positions = layoutCharacterRelationGraph(graph.characters.map((character) => character.id), graph.links);
    /**
     * 人物カードの中心の座標を求める
     * @param id 人物の ID
     * @returns カードの中心の座標
     */
    function center(id: string) {
        const position = positions.get(id) ?? { x: 0, y: 0 };
        return { x: position.x + CHARACTER_RELATION_GRAPH_NODE_WIDTH / 2, y: position.y + CHARACTER_RELATION_GRAPH_NODE_HEIGHT / 2 };
    }
    const nodes: CharacterRelationGraphNodeType[] = graph.characters.map((character) => ({
        id: character.id,
        type: 'character',
        position: positions.get(character.id) ?? { x: 0, y: 0 },
        width: CHARACTER_RELATION_GRAPH_NODE_WIDTH,
        height: CHARACTER_RELATION_GRAPH_NODE_HEIGHT,
        data: { name: character.name, occupation: character.occupation, isDimmed: false, isSelected: false },
    }));
    const edges: CharacterRelationGraphEdgeType[] = graph.links.map((link) => ({
        id: link.id,
        type: 'relation',
        source: link.sourceId,
        target: link.targetId,
        data: {
            label: link.relations.map((relation) => relation.relationName).join('、'),
            sourceCenter: center(link.sourceId),
            targetCenter: center(link.targetId),
            hasReverse: link.hasReverse,
            isDimmed: false,
            isSelected: false,
        },
    }));
    return { nodes, edges, hasCharacters: graph.characters.length > 0, hasRelations: graph.links.length > 0 };
}

// 操作は何もしない
const NOOP_HANDLERS = {
    onNodeClick: () => undefined,
    onEdgeClick: () => undefined,
    onPaneClick: () => undefined,
    onZoomIn: () => undefined,
    onZoomOut: () => undefined,
    onFitView: () => undefined,
    onBack: () => undefined,
};

export const Default: Story = {
    args: {
        workTitle: '夜の訪問者',
        selectedSentences: [],
        ...createGraphProps(RELATIONS),
        ...NOOP_HANDLERS,
    },
};

export const SelectedRelation: Story = {
    args: {
        ...Default.args,
        selectedSentences: [
            { id: 'r4', characterName: '鈴木 花子', targetCharacterName: '高橋 一郎', relationName: '姪' },
            { id: 'r5', characterName: '鈴木 花子', targetCharacterName: '高橋 一郎', relationName: '秘書' },
        ],
    },
};

export const NoRelations: Story = {
    args: {
        ...Default.args,
        ...createGraphProps([]),
    },
};

export const NoCharacters: Story = {
    args: {
        ...Default.args,
        nodes: [],
        edges: [],
        hasCharacters: false,
        hasRelations: false,
    },
};
