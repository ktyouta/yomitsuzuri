import { describe, expect, test } from "vitest";
import { layoutCharacterRelationGraph } from "./layout-character-relation-graph";

// 計算に使う人物と線（関係のない人物 e を含む）
const CHARACTER_IDS = ["a", "b", "c", "d", "e"];
const LINKS = [
    { sourceId: "a", targetId: "b" },
    { sourceId: "b", targetId: "a" },
    { sourceId: "a", targetId: "c" },
    { sourceId: "c", targetId: "d" },
];

describe("layoutCharacterRelationGraph", () => {

    test("すべての人物に、有限の数の座標を返し、余分な人物を返さない", () => {
        const result = layoutCharacterRelationGraph(CHARACTER_IDS, LINKS);
        expect([...result.keys()].sort()).toEqual(CHARACTER_IDS);
        for (const position of result.values()) {
            expect(Number.isFinite(position.x)).toBe(true);
            expect(Number.isFinite(position.y)).toBe(true);
        }
    });

    test("同じ入力なら、同じ配置を返す", () => {
        const first = layoutCharacterRelationGraph(CHARACTER_IDS, LINKS);
        const second = layoutCharacterRelationGraph(CHARACTER_IDS, LINKS);
        expect(second).toEqual(first);
    });

    test("人物・線の並び順が違っても、同じ配置を返す", () => {
        const first = layoutCharacterRelationGraph(CHARACTER_IDS, LINKS);
        const second = layoutCharacterRelationGraph([...CHARACTER_IDS].reverse(), [...LINKS].reverse());
        expect(second).toEqual(first);
    });

    test("人物が0人なら、空を返す", () => {
        expect(layoutCharacterRelationGraph([], []).size).toBe(0);
    });

    test("両端の人物が含まれていない線を渡すと、例外を投げる", () => {
        expect(() => layoutCharacterRelationGraph(["a"], [{ sourceId: "a", targetId: "x" }]))
            .toThrow("線の両端の人物が、配置する人物に含まれていません: a -> x");
    });

    test("引数を書き換えない", () => {
        const characterIds = [...CHARACTER_IDS];
        const links = structuredClone(LINKS);
        layoutCharacterRelationGraph(characterIds, links);
        expect(characterIds).toEqual(CHARACTER_IDS);
        expect(links).toEqual(LINKS);
    });
});
