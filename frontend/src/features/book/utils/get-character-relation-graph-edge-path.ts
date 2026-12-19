import { CHARACTER_RELATION_GRAPH_NODE_HEIGHT, CHARACTER_RELATION_GRAPH_NODE_WIDTH } from '../constants/character-relation-graph-size';
import { type CharacterRelationGraphPositionType } from './layout-character-relation-graph';

// 線の描き方（SVG の path と、関係名を置く位置）
export type CharacterRelationGraphEdgePathType = {
    path: string;
    labelX: number;
    labelY: number;
};

// 線の端とカードの縁との間の隙間（px。矢印の先がカードの枠線に重ならないようにする）
const EDGE_GAP = 4;
// 逆向きの線があるときに、線を曲げてずらす大きさ（px。2本の線と関係名が重ならない幅）
const CURVE_OFFSET = 40;

/**
 * カードの中心から向きの方へ進んだときに、カードの縁と交わる点までの長さを求める
 * @param unitX 向きの x 成分（長さ 1）
 * @param unitY 向きの y 成分（長さ 1）
 * @returns 中心から縁までの長さ
 */
function getDistanceToCardEdge(unitX: number, unitY: number): number {
    const toVerticalEdge = unitX === 0 ? Infinity : (CHARACTER_RELATION_GRAPH_NODE_WIDTH / 2) / Math.abs(unitX);
    const toHorizontalEdge = unitY === 0 ? Infinity : (CHARACTER_RELATION_GRAPH_NODE_HEIGHT / 2) / Math.abs(unitY);
    return Math.min(toVerticalEdge, toHorizontalEdge);
}

/**
 * 2人のカードを結ぶ線の描き方を求める
 * 線はカードの中心どうしを結ぶ向きで、カードの近い縁から出す
 * 逆向きの線もある場合は、進む向きの左側へ曲げる（逆向きの線は反対側へ曲がり、2本が重ならない）
 * @param sourceCenter 元の人物のカードの中心
 * @param targetCenter 先の人物のカードの中心
 * @param hasReverse 逆向きの線もあるか
 * @returns 線の描き方（2人のカードが同じ位置にあるときは null）
 */
export function getCharacterRelationGraphEdgePath(
    sourceCenter: CharacterRelationGraphPositionType,
    targetCenter: CharacterRelationGraphPositionType,
    hasReverse: boolean,
): CharacterRelationGraphEdgePathType | null {

    const dx = targetCenter.x - sourceCenter.x;
    const dy = targetCenter.y - sourceCenter.y;
    const length = Math.hypot(dx, dy);
    if (length === 0) {
        return null;
    }
    const unitX = dx / length;
    const unitY = dy / length;
    const edgeDistance = getDistanceToCardEdge(unitX, unitY) + EDGE_GAP;

    const startX = sourceCenter.x + unitX * edgeDistance;
    const startY = sourceCenter.y + unitY * edgeDistance;
    const endX = targetCenter.x - unitX * edgeDistance;
    const endY = targetCenter.y - unitY * edgeDistance;

    if (!hasReverse) {
        return {
            path: `M ${startX} ${startY} L ${endX} ${endY}`,
            labelX: (startX + endX) / 2,
            labelY: (startY + endY) / 2,
        };
    }

    // 進む向きに垂直な向き（逆向きの線では符号が反対になる）へ、曲げる点をずらす
    const controlX = (startX + endX) / 2 + unitY * CURVE_OFFSET;
    const controlY = (startY + endY) / 2 - unitX * CURVE_OFFSET;
    return {
        path: `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`,
        // 2次ベジェ曲線の中間の点（両端と曲げる点を 1:2:1 で合わせた位置）
        labelX: (startX + controlX * 2 + endX) / 4,
        labelY: (startY + controlY * 2 + endY) / 4,
    };
}
