import { describe, expect, test } from "vitest";
import { CHARACTER_RELATION_GRAPH_NODE_WIDTH } from "../constants/character-relation-graph-size";
import { getCharacterRelationGraphEdgePath } from "./get-character-relation-graph-edge-path";

describe("getCharacterRelationGraphEdgePath", () => {

    test("逆向きの線がなければ、カードの縁から縁へ直線を引き、中点に関係名を置く", () => {
        const result = getCharacterRelationGraphEdgePath({ x: 0, y: 0 }, { x: 400, y: 0 }, false);
        // 横に並ぶ2人は、カードの左右の縁から線を出す（縁との隙間 4px を空ける）
        const edge = CHARACTER_RELATION_GRAPH_NODE_WIDTH / 2 + 4;
        expect(result).toEqual({
            path: `M ${edge} 0 L ${400 - edge} 0`,
            labelX: 200,
            labelY: 0,
        });
    });

    test("逆向きの線があれば曲線にし、逆向きの線とは反対側へ曲げる", () => {
        const forward = getCharacterRelationGraphEdgePath({ x: 0, y: 0 }, { x: 400, y: 0 }, true);
        const backward = getCharacterRelationGraphEdgePath({ x: 400, y: 0 }, { x: 0, y: 0 }, true);
        expect(forward?.path).toContain(" Q ");
        expect(backward?.path).toContain(" Q ");
        // 関係名の位置が、2人を結ぶ直線（y = 0）の反対側に分かれる
        expect(Math.sign(forward?.labelY ?? 0)).toBe(-Math.sign(backward?.labelY ?? 0));
        expect(forward?.labelY).not.toBe(0);
    });

    test("2人のカードが同じ位置にあれば、null を返す", () => {
        expect(getCharacterRelationGraphEdgePath({ x: 10, y: 10 }, { x: 10, y: 10 }, false)).toBeNull();
    });
});
