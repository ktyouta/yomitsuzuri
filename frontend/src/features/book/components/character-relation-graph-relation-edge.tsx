import { cn } from '@/utils/cn';
import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from '@xyflow/react';
import { type CharacterRelationGraphEdgeType } from '../hooks/use-character-relation-graph';
import { getCharacterRelationGraphEdgePath } from '../utils/get-character-relation-graph-edge-path';

// 線を選びやすくするための、線の周りの押せる幅（px）
const INTERACTION_WIDTH = 24;

/**
 * 相関図の線（矢印と関係名。矢印は元の人物から先の人物へ向く）
 * 選んだ線はテーマ色にし、選んだものとつながらない線は薄くする
 */
export function CharacterRelationGraphRelationEdge(props: EdgeProps<CharacterRelationGraphEdgeType>) {

    const { data } = props;
    if (!data) {
        return null;
    }
    // 線の描き方（2人のカードが同じ位置にある場合は描かない）
    const edgePath = getCharacterRelationGraphEdgePath(data.sourceCenter, data.targetCenter, data.hasReverse);
    if (!edgePath) {
        return null;
    }

    return (
        <>
            <BaseEdge
                path={edgePath.path}
                markerEnd={props.markerEnd}
                interactionWidth={INTERACTION_WIDTH}
                className={cn(
                    "fill-none stroke-[1.5] transition-opacity",
                    data.isSelected ? "stroke-accent" : "stroke-ink-sub",
                    data.isDimmed && "opacity-20",
                )}
            />
            <EdgeLabelRenderer>
                {/* 関係名を押しても線を選べるよう、関係名は押せないようにして、下の線に押した操作を通す */}
                <div
                    className={cn(
                        "pointer-events-none absolute max-w-40 truncate rounded-md border bg-surface px-2 py-0.5 text-[15px] font-semibold text-accent transition-opacity",
                        data.isSelected ? "border-accent" : "border-line",
                        data.isDimmed && "opacity-20",
                    )}
                    style={{ transform: `translate(-50%, -50%) translate(${edgePath.labelX}px, ${edgePath.labelY}px)` }}
                >
                    {data.label}
                </div>
            </EdgeLabelRenderer>
        </>
    );
}
