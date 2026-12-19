import { type EdgeMouseHandler, type EdgeTypes, MarkerType, type NodeMouseHandler, type NodeTypes, Panel, ReactFlow } from '@xyflow/react';
// 図の表示の仕組み（重ね方・線の配置等）だけを読み込む。見た目はカード・線・ボタンの部品で付ける
import '@xyflow/react/dist/base.css';
import {
    type CharacterRelationGraphEdgeType,
    type CharacterRelationGraphNodeType,
    type CharacterRelationGraphSentenceType,
} from '../hooks/use-character-relation-graph';
import { CharacterRelationGraphCharacterNode } from './character-relation-graph-character-node';
import { CharacterRelationGraphControls } from './character-relation-graph-controls';
import { CharacterRelationGraphRelationEdge } from './character-relation-graph-relation-edge';

type PropsType = {
    nodes: CharacterRelationGraphNodeType[];
    edges: CharacterRelationGraphEdgeType[];
    hasRelations: boolean;
    selectedSentences: CharacterRelationGraphSentenceType[];
    onNodeClick: NodeMouseHandler<CharacterRelationGraphNodeType>;
    onEdgeClick: EdgeMouseHandler<CharacterRelationGraphEdgeType>;
    onPaneClick: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFitView: () => void;
};

// 人物カード・線の部品（描画のたびに作り直すと図が部品を作り直すため、部品の外で決める）
const NODE_TYPES: NodeTypes = { character: CharacterRelationGraphCharacterNode };
const EDGE_TYPES: EdgeTypes = { relation: CharacterRelationGraphRelationEdge };
// 矢印の色（線の色と同じテーマの色。矢印は色を文字で渡すため、テーマの色の変数を参照する）
const ARROW_COLOR = "rgb(var(--ink-sub-rgb))";
const SELECTED_ARROW_COLOR = "rgb(var(--accent-rgb))";
// 矢印の大きさ（線の太さを 1 とした大きさ。線が細いため、先端が見分けられる大きさにする）
const ARROW_SIZE = 12;
// 縮小できる下限（人物が多くても全体を見渡せるよう、ライブラリの既定より小さくする）
const MIN_ZOOM = 0.2;
// 拡大できる上限
const MAX_ZOOM = 2;
// 全体を表示するときの拡大の上限（人物が少ないときに、カードが大きくなりすぎないようにする）と、周りの余白（図の大きさに対する割合）
const FIT_VIEW_OPTIONS = { maxZoom: 1, padding: 0.15 };

/**
 * 人物相関図の図（人物カード・矢印と関係名・拡大縮小のボタン・選んだ線の文）
 * 図の上では登録・編集をせず、人物カードも動かせない（位置は保存しないため）
 */
export function CharacterRelationGraphCanvas(props: PropsType) {

    // 矢印の付いた線（選んだ線は、矢印も線と同じテーマ色にする）
    const edges = props.edges.map((edge) => ({
        ...edge,
        markerEnd: {
            type: MarkerType.ArrowClosed,
            color: edge.data?.isSelected ? SELECTED_ARROW_COLOR : ARROW_COLOR,
            width: ARROW_SIZE,
            height: ARROW_SIZE,
        },
    }));

    return (
        <ReactFlow
            nodes={props.nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            onNodeClick={props.onNodeClick}
            onEdgeClick={props.onEdgeClick}
            onPaneClick={props.onPaneClick}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            fitView
            fitViewOptions={FIT_VIEW_OPTIONS}
        >
            {/* 選んだ線の関係の文（矢印だけでは逆向きに読まれるおそれがあるため、文でも示す）。関係がないときは、そのことを示す */}
            {(props.selectedSentences.length > 0 || !props.hasRelations) && (
                <Panel position="top-center" className="max-w-[calc(100%-2rem)]">
                    <div className="rounded-lg border border-line bg-surface px-4 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
                        {props.hasRelations ? (
                            <ul className="flex flex-col gap-1">
                                {props.selectedSentences.map((sentence) => (
                                    <li key={sentence.id} className="break-words text-base text-ink-sub">
                                        <span className="font-semibold text-ink">{sentence.characterName}</span>
                                        {' は '}
                                        <span className="font-semibold text-ink">{sentence.targetCharacterName}</span>
                                        {' の '}
                                        <span className="font-semibold text-accent">{sentence.relationName}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-base text-ink-sub">まだ関係が登録されていません。</p>
                        )}
                    </div>
                </Panel>
            )}
            <Panel position="bottom-right">
                <CharacterRelationGraphControls
                    onZoomIn={props.onZoomIn}
                    onZoomOut={props.onZoomOut}
                    onFitView={props.onFitView}
                />
            </Panel>
        </ReactFlow>
    );
}
