import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force';
import { CHARACTER_RELATION_GRAPH_NODE_HEIGHT, CHARACTER_RELATION_GRAPH_NODE_WIDTH } from '../constants/character-relation-graph-size';

// 配置の計算に渡す線（向きは配置に関係しない）
export type CharacterRelationGraphLayoutLinkType = {
    sourceId: string;
    targetId: string;
};

// 人物カードの左上の座標
export type CharacterRelationGraphPositionType = {
    x: number;
    y: number;
};

// 計算の中で使う人物（d3-force が座標・速度を書き込む）
type LayoutNodeType = SimulationNodeDatum & {
    id: string;
};

// 線でつながる2人の中心の間の距離（px。カードの幅に、関係名を置いても矢印が見える余白を足した長さ）
const LINK_DISTANCE = CHARACTER_RELATION_GRAPH_NODE_WIDTH + 120;
// 人物どうしが離れ合う力（負の値ほど強く離れる。線の引力とつり合い、カードが詰まりすぎない強さ）
const REPULSION_STRENGTH = -900;
// カードの重なりを避ける半径（px。d3-force は人物を円とみなすため、横長のカードが収まる、対角線の半分に余白を足す）
const COLLIDE_RADIUS = Math.hypot(CHARACTER_RELATION_GRAPH_NODE_WIDTH, CHARACTER_RELATION_GRAPH_NODE_HEIGHT) / 2 + 16;
// 中心へ引き寄せる力（関係のない人物が遠くへ離れていかない程度に弱くする）
const CENTER_STRENGTH = 0.05;
// 計算を進める回数（d3-force が自然に止まるまでの回数と同じ）
const TICK_COUNT = 300;

/**
 * 文字列を、並び順を決めるために比べる（ロケールに左右されないよう、文字コードで比べる）
 * @param a 比べる文字列
 * @param b 比べる文字列
 * @returns a が先なら負、b が先なら正、同じなら 0
 */
function compareText(a: string, b: string): number {
    if (a < b) {
        return -1;
    }
    if (a > b) {
        return 1;
    }
    return 0;
}

/**
 * 相関図の人物カードの配置を計算する
 * 同じ人物・線なら、並び順にかかわらず同じ配置を返す（開くたびに同じ位置に出し、人物の位置を覚えられるようにするため）
 * @param characterIds 人物の ID
 * @param links 線（両端は characterIds に含まれること）
 * @returns 人物の ID ごとの、カードの左上の座標（引数は書き換えない）
 */
export function layoutCharacterRelationGraph(
    characterIds: string[],
    links: CharacterRelationGraphLayoutLinkType[],
): Map<string, CharacterRelationGraphPositionType> {

    const idSet = new Set(characterIds);
    for (const link of links) {
        if (!idSet.has(link.sourceId) || !idSet.has(link.targetId)) {
            throw new Error(`線の両端の人物が、配置する人物に含まれていません: ${link.sourceId} -> ${link.targetId}`);
        }
    }

    // 入力の並び順で結果が変わらないよう、人物・線を ID の順に並べてから計算する
    const nodes: LayoutNodeType[] = [...idSet].sort(compareText).map((id) => ({ id }));
    const layoutLinks = links
        .map((link) => ({ source: link.sourceId, target: link.targetId }))
        .sort((a, b) => compareText(a.source, b.source) || compareText(a.target, b.target));

    // 作った直後に止め、決まった回数だけ同期的に計算する（時間で進めると、表示の途中で人物が動くため）
    const simulation = forceSimulation(nodes)
        .stop()
        .force('link', forceLink<LayoutNodeType, { source: string; target: string }>(layoutLinks).id((node) => node.id).distance(LINK_DISTANCE))
        .force('charge', forceManyBody().strength(REPULSION_STRENGTH))
        .force('collide', forceCollide(COLLIDE_RADIUS))
        .force('x', forceX(0).strength(CENTER_STRENGTH))
        .force('y', forceY(0).strength(CENTER_STRENGTH));
    simulation.tick(TICK_COUNT);

    // 計算結果はカードの中心の座標のため、左上の座標にする
    return new Map(nodes.map((node) => [
        node.id,
        {
            x: (node.x ?? 0) - CHARACTER_RELATION_GRAPH_NODE_WIDTH / 2,
            y: (node.y ?? 0) - CHARACTER_RELATION_GRAPH_NODE_HEIGHT / 2,
        },
    ]));
}
