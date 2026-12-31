import { describe, it, expect } from "vitest";
import { CharacterRelationAggregate } from "..";
import { CharacterEntity, CharacterRelationEntity } from "../../entity";
import { CharacterAge, CharacterCharacteristic, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, CharacterRelationId, CharacterRelationName, GenderId, WorkId } from "../../value-object";

const WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
const SOURCE_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAW";
const OTHER_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAZ";
const CHARACTER_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FC1";
const CHARACTER_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FC2";
const CHARACTER_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FC3";
const CHARACTER_ID_4 = "01ARZ3NDEKTSV4RRFFQ69G5FC4";
const SOURCE_CHARACTER_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FD1";
const SOURCE_CHARACTER_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FD2";
const SOURCE_CHARACTER_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FD3";
const RELATION_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FE1";
const RELATION_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FE2";
const SOURCE_RELATION_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FF1";
const SOURCE_RELATION_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FF2";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

function createCharacter(id: string, name: string, deleteFlg = false, workId = WORK_ID) {
  return CharacterEntity.reconstruct({
    id: CharacterId.of(id),
    workId: WorkId.of(workId),
    name: CharacterName.of(name),
    iconId: CharacterIconId.of(2),
    age: CharacterAge.of(null),
    genderId: GenderId.of(null),
    occupation: CharacterOccupation.of(null),
    characteristic: CharacterCharacteristic.of(null),
    memo: CharacterMemo.of(null),
    deleteFlg,
  });
}

/**
 * コピー先にもともといる登場人物（oldCharacterId は自身の ID）
 */
function existingCharacter(id: string, name: string, deleteFlg = false) {
  return { character: createCharacter(id, name, deleteFlg), oldCharacterId: CharacterId.of(id) };
}

/**
 * コピーで追加した登場人物（oldCharacterId はコピー元の登場人物の ID）
 */
function copiedCharacter(id: string, name: string, sourceId: string) {
  return { character: createCharacter(id, name), oldCharacterId: CharacterId.of(sourceId) };
}

/**
 * 名前が重複したためコピーしなかった、コピー元の登場人物
 */
function skippedCharacter(id: string, name: string) {
  return createCharacter(id, name, false, SOURCE_WORK_ID);
}

function createRelation(id: string, characterId: string, targetCharacterId: string, relationName: string, deleteFlg = false, workId = WORK_ID) {
  return CharacterRelationEntity.reconstruct({
    id: CharacterRelationId.of(id),
    workId: WorkId.of(workId),
    characterId: CharacterId.of(characterId),
    targetCharacterId: CharacterId.of(targetCharacterId),
    relationName: CharacterRelationName.of(relationName),
    deleteFlg,
  });
}

function createSourceRelation(id: string, characterId: string, targetCharacterId: string, relationName: string, deleteFlg = false) {
  return createRelation(id, characterId, targetCharacterId, relationName, deleteFlg, SOURCE_WORK_ID);
}

function copiedSnapshot(characterId: string, targetCharacterId: string, relationName: string) {
  return {
    id: expect.stringMatching(ULID_PATTERN),
    workId: WORK_ID,
    characterId,
    targetCharacterId,
    relationName,
    deleteFlg: false,
  };
}

function createAggregate(relations: CharacterRelationEntity[] = []) {
  return CharacterRelationAggregate.reconstruct({ workId: WorkId.of(WORK_ID), relations });
}

/**
 * 太郎・花子がコピー先・コピー元の両方にいる場合の引数（どちらもコピーではスキップされている）
 */
function bothExistingParams(relations: CharacterRelationEntity[]) {
  return {
    sourceWorkId: WorkId.of(SOURCE_WORK_ID),
    characters: [existingCharacter(CHARACTER_ID_1, "太郎"), existingCharacter(CHARACTER_ID_2, "花子")],
    skippedCharacters: [skippedCharacter(SOURCE_CHARACTER_ID_1, "太郎"), skippedCharacter(SOURCE_CHARACTER_ID_2, "花子")],
    relations,
  };
}

function addParams(characterId: string, targetCharacterId: string, relationName: string) {
  return {
    characterId: CharacterId.of(characterId),
    targetCharacterId: CharacterId.of(targetCharacterId),
    relationName: CharacterRelationName.of(relationName),
  };
}

function updateParams(relationId: string, characterId: string, targetCharacterId: string, relationName: string) {
  return {
    characterRelationId: CharacterRelationId.of(relationId),
    ...addParams(characterId, targetCharacterId, relationName),
  };
}

describe("CharacterRelationAggregate", () => {
  describe("reconstruct", () => {
    it("渡した人物関係（削除済みを含む）をそのまま保持すること", () => {
      const relations = [
        createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄"),
        createRelation(RELATION_ID_2, CHARACTER_ID_1, CHARACTER_ID_2, "同僚", true),
      ];

      expect(createAggregate(relations).toSnapshot()).toEqual({
        workId: WORK_ID,
        relations: relations.map((relation) => relation.toSnapshot()),
      });
    });

    it("別の作品の人物関係が含まれる場合は throw すること", () => {
      const relations = [
        createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄"),
        createRelation(RELATION_ID_2, CHARACTER_ID_1, CHARACTER_ID_2, "同僚", false, OTHER_WORK_ID),
      ];

      expect(() => createAggregate(relations)).toThrow("別の作品の人物関係が含まれています");
    });
  });

  describe("copy", () => {
    describe("追加する人物関係", () => {
      it("コピーで追加した登場人物同士の関係を、自身の作品の登場人物に結び付けて引数の順に返すこと（向き・関係名はコピー元と同じ）", () => {
        const copied = createAggregate().copy({
          sourceWorkId: WorkId.of(SOURCE_WORK_ID),
          characters: [
            copiedCharacter(CHARACTER_ID_1, "太郎", SOURCE_CHARACTER_ID_1),
            copiedCharacter(CHARACTER_ID_2, "花子", SOURCE_CHARACTER_ID_2),
          ],
          skippedCharacters: [],
          relations: [
            createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
            createSourceRelation(SOURCE_RELATION_ID_2, SOURCE_CHARACTER_ID_2, SOURCE_CHARACTER_ID_1, "妹"),
          ],
        });

        expect(copied.map((relation) => relation.toSnapshot())).toEqual([
          copiedSnapshot(CHARACTER_ID_1, CHARACTER_ID_2, "兄"),
          copiedSnapshot(CHARACTER_ID_2, CHARACTER_ID_1, "妹"),
        ]);
      });

      it("追加した人物関係の ID は、コピー元の ID と異なること", () => {
        const [copied] = createAggregate().copy(bothExistingParams([
          createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
        ]));

        expect(copied?.id.value).toMatch(ULID_PATTERN);
        expect(copied?.id.value).not.toBe(SOURCE_RELATION_ID_1);
      });

      it("人物がスキップされている場合、自身の作品の同名の登場人物に結び付けること", () => {
        const copied = createAggregate().copy({
          sourceWorkId: WorkId.of(SOURCE_WORK_ID),
          characters: [existingCharacter(CHARACTER_ID_1, "太郎"), copiedCharacter(CHARACTER_ID_2, "花子", SOURCE_CHARACTER_ID_2)],
          skippedCharacters: [skippedCharacter(SOURCE_CHARACTER_ID_1, "太郎")],
          relations: [createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄")],
        });

        expect(copied.map((relation) => relation.toSnapshot())).toEqual([copiedSnapshot(CHARACTER_ID_1, CHARACTER_ID_2, "兄")]);
      });

      it("相手がスキップされている場合、自身の作品の同名の登場人物に結び付けること", () => {
        const copied = createAggregate().copy({
          sourceWorkId: WorkId.of(SOURCE_WORK_ID),
          characters: [copiedCharacter(CHARACTER_ID_1, "太郎", SOURCE_CHARACTER_ID_1), existingCharacter(CHARACTER_ID_2, "花子")],
          skippedCharacters: [skippedCharacter(SOURCE_CHARACTER_ID_2, "花子")],
          relations: [createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄")],
        });

        expect(copied.map((relation) => relation.toSnapshot())).toEqual([copiedSnapshot(CHARACTER_ID_1, CHARACTER_ID_2, "兄")]);
      });

      it("既存の人物関係（削除済みを含む）を変更せず、その末尾に引数の順で追加すること", () => {
        const existing = createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "同僚");
        const deleted = createRelation(RELATION_ID_2, CHARACTER_ID_1, CHARACTER_ID_2, "友人", true);
        const before = [existing.toSnapshot(), deleted.toSnapshot()];
        const aggregate = createAggregate([existing, deleted]);

        const copied = aggregate.copy(bothExistingParams([
          createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
          createSourceRelation(SOURCE_RELATION_ID_2, SOURCE_CHARACTER_ID_2, SOURCE_CHARACTER_ID_1, "妹"),
        ]));

        expect(copied).toHaveLength(2);
        expect(aggregate.toSnapshot()).toEqual({
          workId: WORK_ID,
          relations: [...before, ...copied.map((relation) => relation.toSnapshot())],
        });
      });

      it("同じ人物関係をもう一度コピーしても、重複として追加しないこと", () => {
        const aggregate = createAggregate();
        const params = bothExistingParams([
          createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
        ]);

        expect(aggregate.copy(params)).toHaveLength(1);
        expect(aggregate.copy(params)).toEqual([]);
      });

      it("コピー元の人物関係がない場合は空を返すこと", () => {
        expect(createAggregate().copy(bothExistingParams([]))).toEqual([]);
      });
    });

    describe("重複する人物関係", () => {
      it.each([
        { label: "同じ向き", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_2, deleteFlg: false },
        { label: "逆向き", characterId: CHARACTER_ID_2, targetCharacterId: CHARACTER_ID_1, deleteFlg: false },
        { label: "削除済みで同じ向き", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_2, deleteFlg: true },
        { label: "削除済みで逆向き", characterId: CHARACTER_ID_2, targetCharacterId: CHARACTER_ID_1, deleteFlg: true },
      ])("同じ2人の間に同じ関係名の既存の関係がある場合は追加しないこと（既存の関係: $label）", ({ characterId, targetCharacterId, deleteFlg }) => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, characterId, targetCharacterId, "兄", deleteFlg)]);

        const copied = aggregate.copy(bothExistingParams([
          createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
        ]));

        expect(copied).toEqual([]);
      });

      it("同じ2人の間でも、関係名が異なる場合は追加すること", () => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "同僚")]);

        const copied = aggregate.copy(bothExistingParams([
          createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
        ]));

        expect(copied.map((relation) => relation.toSnapshot())).toEqual([copiedSnapshot(CHARACTER_ID_1, CHARACTER_ID_2, "兄")]);
      });

      it("同じ2人の間に既存の関係が複数ある場合、そのどれと重複しても追加しないこと", () => {
        const aggregate = createAggregate([
          createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄"),
          createRelation(RELATION_ID_2, CHARACTER_ID_1, CHARACTER_ID_2, "同僚"),
        ]);

        const copied = aggregate.copy(bothExistingParams([
          createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
          createSourceRelation(SOURCE_RELATION_ID_2, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "同僚"),
        ]));

        expect(copied).toEqual([]);
      });

      it("名前に区切り文字のような記号が含まれても、別の2人の関係を重複としないこと", () => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "相棒")]);

        const copied = aggregate.copy({
          sourceWorkId: WorkId.of(SOURCE_WORK_ID),
          characters: [
            existingCharacter(CHARACTER_ID_1, "R-2"),
            existingCharacter(CHARACTER_ID_2, "D"),
            copiedCharacter(CHARACTER_ID_3, "R", SOURCE_CHARACTER_ID_1),
            copiedCharacter(CHARACTER_ID_4, "2-D", SOURCE_CHARACTER_ID_2),
          ],
          skippedCharacters: [],
          relations: [createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "相棒")],
        });

        expect(copied.map((relation) => relation.toSnapshot())).toEqual([copiedSnapshot(CHARACTER_ID_3, CHARACTER_ID_4, "相棒")]);
      });
    });

    describe("自身の作品で削除済みの登場人物が関わる人物関係", () => {
      it.each([
        { label: "人物", characterDeleteFlg: true, targetDeleteFlg: false },
        { label: "相手", characterDeleteFlg: false, targetDeleteFlg: true },
      ])("$label が自身の作品で削除済みの場合は追加しないこと", ({ characterDeleteFlg, targetDeleteFlg }) => {
        const copied = createAggregate().copy({
          ...bothExistingParams([
            createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
          ]),
          characters: [
            existingCharacter(CHARACTER_ID_1, "太郎", characterDeleteFlg),
            existingCharacter(CHARACTER_ID_2, "花子", targetDeleteFlg),
          ],
        });

        expect(copied).toEqual([]);
      });

      it("削除済みの登場人物が関わらない人物関係は追加すること", () => {
        const copied = createAggregate().copy({
          sourceWorkId: WorkId.of(SOURCE_WORK_ID),
          characters: [
            existingCharacter(CHARACTER_ID_1, "太郎", true),
            copiedCharacter(CHARACTER_ID_2, "花子", SOURCE_CHARACTER_ID_2),
            copiedCharacter(CHARACTER_ID_3, "次郎", SOURCE_CHARACTER_ID_3),
          ],
          skippedCharacters: [skippedCharacter(SOURCE_CHARACTER_ID_1, "太郎")],
          relations: [
            createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄"),
            createSourceRelation(SOURCE_RELATION_ID_2, SOURCE_CHARACTER_ID_2, SOURCE_CHARACTER_ID_3, "友人"),
          ],
        });

        expect(copied.map((relation) => relation.toSnapshot())).toEqual([copiedSnapshot(CHARACTER_ID_2, CHARACTER_ID_3, "友人")]);
      });
    });

    describe("事前条件", () => {
      it("コピー元の作品が自身の作品の場合は throw すること", () => {
        expect(() => createAggregate().copy({ ...bothExistingParams([]), sourceWorkId: WorkId.of(WORK_ID) }))
          .toThrow("同一の作品から人物関係をコピーすることはできません");
      });

      it("コピー元の作品に属さない人物関係が含まれる場合は throw すること", () => {
        const relation = createRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄", false, OTHER_WORK_ID);

        expect(() => createAggregate().copy(bothExistingParams([relation])))
          .toThrow("コピー元の作品に属さない人物関係が含まれています");
      });

      it("コピー元に削除済みの人物関係が含まれる場合は throw すること", () => {
        const relation = createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄", true);

        expect(() => createAggregate().copy(bothExistingParams([relation])))
          .toThrow("コピー元に削除済みの人物関係が含まれています");
      });

      it.each([
        { label: "コピー元の作品", workId: SOURCE_WORK_ID },
        { label: "無関係の作品", workId: OTHER_WORK_ID },
      ])("characters に自身の作品に属さない登場人物が含まれる場合は throw すること（$label）", ({ workId }) => {
        const params = bothExistingParams([]);
        const otherWorkCharacter = {
          character: createCharacter(CHARACTER_ID_3, "次郎", false, workId),
          oldCharacterId: CharacterId.of(CHARACTER_ID_3),
        };

        expect(() => createAggregate().copy({ ...params, characters: [...params.characters, otherWorkCharacter] }))
          .toThrow("コピー先の作品に属さない登場人物が含まれています");
      });

      it.each([
        { label: "自身の作品", workId: WORK_ID },
        { label: "無関係の作品", workId: OTHER_WORK_ID },
      ])("skippedCharacters にコピー元の作品に属さない登場人物が含まれる場合は throw すること（$label）", ({ workId }) => {
        const params = bothExistingParams([]);
        const otherWorkCharacter = createCharacter(SOURCE_CHARACTER_ID_3, "次郎", false, workId);

        expect(() => createAggregate().copy({ ...params, skippedCharacters: [...params.skippedCharacters, otherWorkCharacter] }))
          .toThrow("コピーしなかった登場人物に、コピー元の作品に属さない登場人物が含まれています");
      });

      it.each([
        { label: "人物", characterId: CHARACTER_ID_3, targetCharacterId: CHARACTER_ID_1 },
        { label: "相手", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_3 },
      ])("保持する人物関係の$label が characters に含まれない場合は throw すること", ({ characterId, targetCharacterId }) => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, characterId, targetCharacterId, "兄")]);

        expect(() => aggregate.copy(bothExistingParams([])))
          .toThrow("コピー先の人物関係の人物または相手が、渡された登場人物に含まれていません");
      });

      it("コピー元の人物関係の人物が characters・skippedCharacters のどちらにも含まれない場合は throw すること", () => {
        const relation = createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_3, SOURCE_CHARACTER_ID_2, "兄");

        expect(() => createAggregate().copy(bothExistingParams([relation])))
          .toThrow("コピー元の人物関係の人物が、渡された登場人物に含まれていません");
      });

      it("コピー元の人物関係の相手が characters・skippedCharacters のどちらにも含まれない場合は throw すること", () => {
        const relation = createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_3, "兄");

        expect(() => createAggregate().copy(bothExistingParams([relation])))
          .toThrow("コピー元の人物関係の相手が、渡された登場人物に含まれていません");
      });

      it.each([
        { label: "人物", characters: [existingCharacter(CHARACTER_ID_2, "花子")] },
        { label: "相手", characters: [existingCharacter(CHARACTER_ID_1, "太郎")] },
      ])("追加する人物関係の$label と同名の登場人物が characters に含まれない場合は throw すること", ({ characters }) => {
        const relation = createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄");

        expect(() => createAggregate().copy({ ...bothExistingParams([relation]), characters }))
          .toThrow("同名の登場人物が、コピー先の登場人物に含まれていません");
      });

      it("追加する人物関係の人物と相手が、自身の作品で同じ登場人物になる場合は throw すること", () => {
        const relation = createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄");

        expect(() => createAggregate().copy({
          ...bothExistingParams([relation]),
          skippedCharacters: [skippedCharacter(SOURCE_CHARACTER_ID_1, "太郎"), skippedCharacter(SOURCE_CHARACTER_ID_2, "太郎")],
        })).toThrow("人物と相手がコピー先で同じ登場人物になるため");
      });

      it("throw した場合は自身を変更しないこと（先に処理した人物関係も追加しない）", () => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "同僚")]);
        const before = aggregate.toSnapshot();
        const valid = createSourceRelation(SOURCE_RELATION_ID_1, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_2, "兄");
        const invalid = createSourceRelation(SOURCE_RELATION_ID_2, SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_3, "友人");

        expect(() => aggregate.copy(bothExistingParams([valid, invalid]))).toThrow();

        expect(aggregate.toSnapshot()).toEqual(before);
      });
    });
  });

  describe("add", () => {
    describe("追加する人物関係", () => {
      it("渡した人物・相手・関係名で、自身の作品に属する削除されていない人物関係を、新しい ID を採番して返すこと", () => {
        const added = createAggregate().add(addParams(CHARACTER_ID_1, CHARACTER_ID_2, "兄"))._unsafeUnwrap();

        expect(added.toSnapshot()).toEqual({
          id: expect.stringMatching(ULID_PATTERN),
          workId: WORK_ID,
          characterId: CHARACTER_ID_1,
          targetCharacterId: CHARACTER_ID_2,
          relationName: "兄",
          deleteFlg: false,
        });
      });

      it("既存の人物関係（削除済みを含む）を変更せず、その末尾に追加すること", () => {
        const existing = createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "同僚");
        const deleted = createRelation(RELATION_ID_2, CHARACTER_ID_1, CHARACTER_ID_2, "友人", true);
        const before = [existing.toSnapshot(), deleted.toSnapshot()];
        const aggregate = createAggregate([existing, deleted]);

        const added = aggregate.add(addParams(CHARACTER_ID_1, CHARACTER_ID_2, "兄"))._unsafeUnwrap();

        expect(aggregate.toSnapshot()).toEqual({
          workId: WORK_ID,
          relations: [...before, added.toSnapshot()],
        });
      });

      it.each([
        { label: "人物が別", characterId: CHARACTER_ID_3, targetCharacterId: CHARACTER_ID_2 },
        { label: "相手が別", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_3 },
      ])("関係名が同じでも、別の2人の関係は重複とせず追加すること（$label）", ({ characterId, targetCharacterId }) => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄")]);

        expect(aggregate.add(addParams(characterId, targetCharacterId, "兄")).isOk()).toBe(true);
      });
    });

    describe("追加しない場合", () => {
      it.each([
        { label: "同じ向き", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_2, deleteFlg: false, type: "DUPLICATE_RELATION" },
        { label: "逆向き", characterId: CHARACTER_ID_2, targetCharacterId: CHARACTER_ID_1, deleteFlg: false, type: "DUPLICATE_RELATION" },
        { label: "削除済みで同じ向き", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_2, deleteFlg: true, type: "DUPLICATE_DELETED_RELATION" },
        { label: "削除済みで逆向き", characterId: CHARACTER_ID_2, targetCharacterId: CHARACTER_ID_1, deleteFlg: true, type: "DUPLICATE_DELETED_RELATION" },
      ])("同じ2人の間に同じ関係名の既存の関係がある場合は $type を返し、自身を変更しないこと（既存の関係: $label）", ({ characterId, targetCharacterId, deleteFlg, type }) => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, characterId, targetCharacterId, "兄", deleteFlg)]);
        const before = aggregate.toSnapshot();

        const result = aggregate.add(addParams(CHARACTER_ID_1, CHARACTER_ID_2, "兄"));

        expect(result._unsafeUnwrapErr()).toEqual({ type });
        expect(aggregate.toSnapshot()).toEqual(before);
      });

      it("削除済みのものと削除されていないものの両方と重複する場合は、DUPLICATE_RELATION を返すこと", () => {
        const aggregate = createAggregate([
          createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄", true),
          createRelation(RELATION_ID_2, CHARACTER_ID_2, CHARACTER_ID_1, "兄"),
        ]);

        const result = aggregate.add(addParams(CHARACTER_ID_1, CHARACTER_ID_2, "兄"));

        expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_RELATION" });
      });

      it("追加した人物関係と同じものをもう一度追加しようとした場合は、DUPLICATE_RELATION を返すこと", () => {
        const aggregate = createAggregate();
        const params = addParams(CHARACTER_ID_1, CHARACTER_ID_2, "兄");

        expect(aggregate.add(params).isOk()).toBe(true);
        expect(aggregate.add(params)._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_RELATION" });
      });

      it("人物と相手が同じ場合は CHARACTER_RELATION_SELF を返し、自身を変更しないこと", () => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄")]);
        const before = aggregate.toSnapshot();

        const result = aggregate.add(addParams(CHARACTER_ID_1, CHARACTER_ID_1, "兄"));

        expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_RELATION_SELF" });
        expect(aggregate.toSnapshot()).toEqual(before);
      });
    });
  });

  describe("update", () => {
    describe("更新する人物関係", () => {
      it("更新対象の人物・相手・関係名だけを置き換えて返し、他の人物関係は変更しないこと", () => {
        const target = createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄");
        const other = createRelation(RELATION_ID_2, CHARACTER_ID_1, CHARACTER_ID_2, "同僚", true);
        const otherBefore = other.toSnapshot();
        const aggregate = createAggregate([target, other]);

        const updated = aggregate.update(updateParams(RELATION_ID_1, CHARACTER_ID_3, CHARACTER_ID_4, "友人"))._unsafeUnwrap();

        const expected = {
          id: RELATION_ID_1,
          workId: WORK_ID,
          characterId: CHARACTER_ID_3,
          targetCharacterId: CHARACTER_ID_4,
          relationName: "友人",
          deleteFlg: false,
        };
        expect(updated.toSnapshot()).toEqual(expected);
        expect(aggregate.toSnapshot()).toEqual({ workId: WORK_ID, relations: [expected, otherBefore] });
      });

      it.each([
        { label: "変更なし", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_2 },
        { label: "人物と相手の入れ替え", characterId: CHARACTER_ID_2, targetCharacterId: CHARACTER_ID_1 },
      ])("更新対象自身とは重複とせず、更新すること（$label）", ({ characterId, targetCharacterId }) => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "友人")]);

        const updated = aggregate.update(updateParams(RELATION_ID_1, characterId, targetCharacterId, "友人"))._unsafeUnwrap();

        expect(updated.characterId.value).toBe(characterId);
        expect(updated.targetCharacterId.value).toBe(targetCharacterId);
      });
    });

    describe("更新しない場合", () => {
      it.each([
        { label: "保持していない", relations: [] },
        { label: "削除済み", relations: [createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄", true)] },
      ])("更新対象が$label 場合は CHARACTER_RELATION_NOT_FOUND を返し、自身を変更しないこと", ({ relations }) => {
        const aggregate = createAggregate(relations);
        const before = aggregate.toSnapshot();

        const result = aggregate.update(updateParams(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "友人"));

        expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_RELATION_NOT_FOUND" });
        expect(aggregate.toSnapshot()).toEqual(before);
      });

      it.each([
        { label: "同じ向き", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_2, deleteFlg: false, type: "DUPLICATE_RELATION" },
        { label: "逆向き", characterId: CHARACTER_ID_2, targetCharacterId: CHARACTER_ID_1, deleteFlg: false, type: "DUPLICATE_RELATION" },
        { label: "削除済みで同じ向き", characterId: CHARACTER_ID_1, targetCharacterId: CHARACTER_ID_2, deleteFlg: true, type: "DUPLICATE_DELETED_RELATION" },
        { label: "削除済みで逆向き", characterId: CHARACTER_ID_2, targetCharacterId: CHARACTER_ID_1, deleteFlg: true, type: "DUPLICATE_DELETED_RELATION" },
      ])("更新後と同じ関係が他にある場合は $type を返し、自身を変更しないこと（他の関係: $label）", ({ characterId, targetCharacterId, deleteFlg, type }) => {
        const aggregate = createAggregate([
          createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "同僚"),
          createRelation(RELATION_ID_2, characterId, targetCharacterId, "兄", deleteFlg),
        ]);
        const before = aggregate.toSnapshot();

        const result = aggregate.update(updateParams(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄"));

        expect(result._unsafeUnwrapErr()).toEqual({ type });
        expect(aggregate.toSnapshot()).toEqual(before);
      });

      it("更新後の人物と相手が同じ場合は CHARACTER_RELATION_SELF を返し、自身を変更しないこと", () => {
        const aggregate = createAggregate([createRelation(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_2, "兄")]);
        const before = aggregate.toSnapshot();

        const result = aggregate.update(updateParams(RELATION_ID_1, CHARACTER_ID_1, CHARACTER_ID_1, "友人"));

        expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_RELATION_SELF" });
        expect(aggregate.toSnapshot()).toEqual(before);
      });
    });
  });
});
