import { type EdgeMouseHandler, type NodeMouseHandler } from '@xyflow/react';
import { HiArrowLeft, HiOutlineChevronLeft, HiOutlineUser } from 'react-icons/hi2';
import {
    type CharacterRelationGraphEdgeType,
    type CharacterRelationGraphNodeType,
    type CharacterRelationGraphSentenceType,
} from '../hooks/use-character-relation-graph';
import { CharacterRelationGraphCanvas } from './character-relation-graph-canvas';
import { WorkDetailTabEmpty } from './work-detail-tab-empty';

type PropsType = {
    workTitle: string;
    hasCharacters: boolean;
    hasRelations: boolean;
    nodes: CharacterRelationGraphNodeType[];
    edges: CharacterRelationGraphEdgeType[];
    selectedSentences: CharacterRelationGraphSentenceType[];
    onNodeClick: NodeMouseHandler<CharacterRelationGraphNodeType>;
    onEdgeClick: EdgeMouseHandler<CharacterRelationGraphEdgeType>;
    onPaneClick: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFitView: () => void;
    onBack: () => void;
};

/**
 * 人物相関図の画面（関係一覧に戻る・見出しと作品名・図）
 * 人物が多くても見渡せるよう、図は本文の領域いっぱいに広げる（作品詳細のような、中央の決まった幅の列には入れない）
 */
export function CharacterRelationGraph(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {/* 関係一覧に戻る（640px 未満は丸いボタンだけにする） */}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label="関係一覧に戻る"
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 sm:block" />
                    <span className="hidden text-[13px] sm:inline sm:text-base">
                        関係一覧に戻る
                    </span>
                </button>
            </div>

            <div className="flex flex-1 flex-col px-4 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-8 lg:px-8">
                {/* 見出し（見出しの下に、どの作品の相関図かを出す） */}
                <div className="min-w-0">
                    <h1 className="text-xl font-bold text-ink sm:text-3xl">
                        人物相関図
                    </h1>
                    <p className="mt-1 break-words text-sm text-ink-sub sm:text-lg">
                        『{props.workTitle}』
                    </p>
                </div>

                {props.hasCharacters ? (
                    // 図の領域（図は領域に敷き詰める。横向きのスマホでも図が潰れないよう、最低の高さを付ける）
                    <div className="relative mt-4 min-h-[360px] flex-1 overflow-hidden rounded-lg border border-line bg-canvas sm:mt-6">
                        <div className="absolute inset-0">
                            <CharacterRelationGraphCanvas
                                nodes={props.nodes}
                                edges={props.edges}
                                hasRelations={props.hasRelations}
                                selectedSentences={props.selectedSentences}
                                onNodeClick={props.onNodeClick}
                                onEdgeClick={props.onEdgeClick}
                                onPaneClick={props.onPaneClick}
                                onZoomIn={props.onZoomIn}
                                onZoomOut={props.onZoomOut}
                                onFitView={props.onFitView}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="mt-6">
                        <WorkDetailTabEmpty icon={HiOutlineUser} message="まだ人物が登録されていません。" />
                    </div>
                )}
            </div>
        </div>
    );
}
