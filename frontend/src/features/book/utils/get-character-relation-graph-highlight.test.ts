import { describe, expect, test } from "vitest";
import { getCharacterRelationGraphHighlight } from "./get-character-relation-graph-highlight";

// 判定に使う人物（e は関係のない人物）
const CHARACTER_IDS = ["a", "b", "c", "d", "e"];
// 判定に使う線（a と b は両方向）
const LINKS = [
    { id: "a->b", sourceId: "a", targetId: "b" },
    { id: "b->a", sourceId: "b", targetId: "a" },
    { id: "c->a", sourceId: "c", targetId: "a" },
    { id: "c->d", sourceId: "c", targetId: "d" },
];

describe("getCharacterRelationGraphHighlight", () => {

    test("何も選んでいなければ、null を返す（すべて薄くしない）", () => {
        expect(getCharacterRelationGraphHighlight(CHARACTER_IDS, LINKS, null)).toBeNull();
    });

    test("人物を選んだら、その人物と、どちらの向きでも線でつながる人物とその線を残す", () => {
        const result = getCharacterRelationGraphHighlight(CHARACTER_IDS, LINKS, { kind: "character", id: "a" });
        expect(result).toEqual({
            characterIds: new Set(["a", "b", "c"]),
            linkIds: new Set(["a->b", "b->a", "c->a"]),
        });
    });

    test("関係のない人物を選んだら、その人物だけを残す", () => {
        const result = getCharacterRelationGraphHighlight(CHARACTER_IDS, LINKS, { kind: "character", id: "e" });
        expect(result).toEqual({
            characterIds: new Set(["e"]),
            linkIds: new Set(),
        });
    });

    test("選んだ人物が図にいなければ、null を返す", () => {
        expect(getCharacterRelationGraphHighlight(CHARACTER_IDS, LINKS, { kind: "character", id: "x" })).toBeNull();
    });

    test("線を選んだら、その線と両端の2人を残す", () => {
        const result = getCharacterRelationGraphHighlight(CHARACTER_IDS, LINKS, { kind: "link", id: "c->d" });
        expect(result).toEqual({
            characterIds: new Set(["c", "d"]),
            linkIds: new Set(["c->d"]),
        });
    });

    test("選んだ線が図になければ、null を返す", () => {
        expect(getCharacterRelationGraphHighlight(CHARACTER_IDS, LINKS, { kind: "link", id: "x->y" })).toBeNull();
    });
});
