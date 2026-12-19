import { describe, expect, test } from "vitest";
import { buildCharacterRelationGraph } from "./build-character-relation-graph";

type CharacterInputType = Parameters<typeof buildCharacterRelationGraph>[0][number];
type RelationInputType = Parameters<typeof buildCharacterRelationGraph>[1][number];

/**
 * 人物一覧の1件を作る
 * @param id 人物の ID
 * @param values 上書きする値
 * @returns 人物一覧の1件
 */
function createCharacter(id: string, values: Partial<CharacterInputType> = {}): CharacterInputType {
    return { id, name: `人物${id}`, occupation: null, deleteFlg: false, ...values };
}

/**
 * 関係一覧の1件を作る
 * @param id 関係の ID
 * @param characterId 元の人物の ID
 * @param targetCharacterId 先の人物の ID
 * @param values 上書きする値
 * @returns 関係一覧の1件
 */
function createRelation(id: string, characterId: string, targetCharacterId: string, values: Partial<RelationInputType> = {}): RelationInputType {
    return { id, characterId, targetCharacterId, relationName: `関係${id}`, deleteFlg: false, ...values };
}

describe("buildCharacterRelationGraph", () => {

    test("削除されていない人物ごとに、名前と職業を持つ人物を作る", () => {
        const result = buildCharacterRelationGraph(
            [createCharacter("a", { name: "山田", occupation: "医師" }), createCharacter("b")],
            [],
        );
        expect(result.characters).toEqual([
            { id: "a", name: "山田", occupation: "医師" },
            { id: "b", name: "人物b", occupation: null },
        ]);
    });

    test("削除済みの人物を除く", () => {
        const result = buildCharacterRelationGraph(
            [createCharacter("a"), createCharacter("b", { deleteFlg: true })],
            [],
        );
        expect(result.characters.map((character) => character.id)).toEqual(["a"]);
    });

    test("関係が1つもない人物も、人物として残す", () => {
        const result = buildCharacterRelationGraph(
            [createCharacter("a"), createCharacter("b"), createCharacter("c")],
            [createRelation("r1", "a", "b")],
        );
        expect(result.characters.map((character) => character.id)).toEqual(["a", "b", "c"]);
    });

    test("削除済みの関係を線にしない", () => {
        const result = buildCharacterRelationGraph(
            [createCharacter("a"), createCharacter("b")],
            [createRelation("r1", "a", "b", { deleteFlg: true })],
        );
        expect(result.links).toEqual([]);
    });

    test("両端のどちらかが図にいない関係を線にしない", () => {
        const result = buildCharacterRelationGraph(
            [createCharacter("a"), createCharacter("b", { deleteFlg: true })],
            [createRelation("r1", "a", "b"), createRelation("r2", "x", "a")],
        );
        expect(result.links).toEqual([]);
    });

    test("同じ向きの関係を1本の線にまとめ、関係名を入力の順に並べる", () => {
        const result = buildCharacterRelationGraph(
            [createCharacter("a"), createCharacter("b")],
            [createRelation("r1", "a", "b", { relationName: "兄" }), createRelation("r2", "a", "b", { relationName: "上司" })],
        );
        expect(result.links).toEqual([
            {
                id: "a->b",
                sourceId: "a",
                targetId: "b",
                relations: [{ id: "r1", relationName: "兄" }, { id: "r2", relationName: "上司" }],
                hasReverse: false,
            },
        ]);
    });

    test("逆向きの線があれば、両方の線に逆向きの線があることを持たせる", () => {
        const result = buildCharacterRelationGraph(
            [createCharacter("a"), createCharacter("b"), createCharacter("c")],
            [createRelation("r1", "a", "b"), createRelation("r2", "b", "a"), createRelation("r3", "a", "c")],
        );
        expect(result.links.map((link) => [link.id, link.hasReverse])).toEqual([
            ["a->b", true],
            ["b->a", true],
            ["a->c", false],
        ]);
    });

    test("人物・関係が空なら、空の人物と線を返す", () => {
        expect(buildCharacterRelationGraph([], [])).toEqual({ characters: [], links: [] });
    });

    test("引数を書き換えない", () => {
        const characters = [createCharacter("a"), createCharacter("b")];
        const relations = [createRelation("r1", "a", "b"), createRelation("r2", "b", "a")];
        const charactersCopy = structuredClone(characters);
        const relationsCopy = structuredClone(relations);
        buildCharacterRelationGraph(characters, relations);
        expect(characters).toEqual(charactersCopy);
        expect(relations).toEqual(relationsCopy);
    });
});
