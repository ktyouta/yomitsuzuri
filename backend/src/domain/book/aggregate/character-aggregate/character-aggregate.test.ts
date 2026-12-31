import { describe, it, expect } from "vitest";
import { CharacterAggregate } from "..";
import { CharacterEntity } from "../../entity";
import { CharacterAge, CharacterCharacteristic, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, WorkId } from "../../value-object";

const WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
const SOURCE_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAW";
const OTHER_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAZ";
const CHARACTER_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FAX";
const CHARACTER_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FAY";
const SOURCE_CHARACTER_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FB0";
const SOURCE_CHARACTER_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FB1";
const SOURCE_CHARACTER_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FB2";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

function createCharacter(id: string, name: string, deleteFlg = false, workId = WORK_ID) {
  return CharacterEntity.reconstruct({
    id: CharacterId.of(id),
    workId: WorkId.of(workId),
    name: CharacterName.of(name),
    iconId: CharacterIconId.of(2),
    age: CharacterAge.of("40代"),
    genderId: GenderId.of(1),
    occupation: CharacterOccupation.of("執事"),
    characteristic: CharacterCharacteristic.of("几帳面"),
    memo: CharacterMemo.of("鍵を管理している"),
    deleteFlg,
  });
}

function createSourceCharacter(id: string, name: string, deleteFlg = false) {
  return createCharacter(id, name, deleteFlg, SOURCE_WORK_ID);
}

function copiedSnapshot(name: string) {
  return {
    id: expect.stringMatching(ULID_PATTERN),
    workId: WORK_ID,
    name,
    iconId: 2,
    age: "40代",
    genderId: 1,
    occupation: "執事",
    characteristic: "几帳面",
    memo: "鍵を管理している",
    deleteFlg: false,
  };
}

/**
 * 追加する登場人物の情報（名前以外は createCharacter と同じ値）
 * @param name 登場人物名
 * @returns 追加する登場人物の情報
 */
function characterParam(name: string) {
  return {
    name: CharacterName.of(name),
    iconId: CharacterIconId.of(2),
    age: CharacterAge.of("40代"),
    genderId: GenderId.of(1),
    occupation: CharacterOccupation.of("執事"),
    characteristic: CharacterCharacteristic.of("几帳面"),
    memo: CharacterMemo.of("鍵を管理している"),
  };
}

/**
 * 更新後の登場人物の情報（名前・アイコン以外は未設定）
 * @param name 登場人物名
 * @returns 更新後の登場人物の情報
 */
function updateParam(name: string) {
  return {
    name: CharacterName.of(name),
    iconId: CharacterIconId.of(3),
    age: CharacterAge.of(null),
    genderId: GenderId.of(null),
    occupation: CharacterOccupation.of(null),
    characteristic: CharacterCharacteristic.of(null),
    memo: CharacterMemo.of(null),
  };
}

describe("CharacterAggregate", () => {
  describe("reconstruct", () => {
    it("渡した登場人物（削除済みを含む）をそのまま保持すること", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子", true)],
      });

      expect(aggregate.toSnapshot()).toEqual({
        workId: WORK_ID,
        characters: [
          createCharacter(CHARACTER_ID_1, "太郎").toSnapshot(),
          createCharacter(CHARACTER_ID_2, "花子", true).toSnapshot(),
        ],
      });
    });

    it("別の作品の登場人物が含まれる場合は throw すること", () => {
      expect(() => CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子", false, OTHER_WORK_ID)],
      })).toThrow();
    });
  });

  describe("add", () => {
    it("自身の作品に属する新しい ID の削除されていない登場人物を末尾に追加し、追加した登場人物を返すこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      const added = aggregate.add(characterParam("次郎"));

      expect(added._unsafeUnwrap().toSnapshot()).toEqual(copiedSnapshot("次郎"));
      expect(aggregate.toSnapshot().characters).toEqual([
        createCharacter(CHARACTER_ID_1, "太郎").toSnapshot(),
        copiedSnapshot("次郎"),
      ]);
    });

    it("削除されていない同名の登場人物がある場合、DUPLICATE_NAME を返し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      const added = aggregate.add(characterParam("太郎"));

      expect(added._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_NAME" });
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎").toSnapshot()]);
    });

    it("削除済みの同名の登場人物だけがある場合、DUPLICATE_DELETED_NAME を返し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎", true)],
      });

      const added = aggregate.add(characterParam("太郎"));

      expect(added._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_NAME" });
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎", true).toSnapshot()]);
    });
  });

  describe("update", () => {
    it("更新対象の登場人物の名前・アイコン・年齢・性別・職業・特徴・メモを置き換え、更新後の登場人物を返すこと（他の登場人物は変更しない）", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子")],
      });

      const updated = aggregate.update({ id: CharacterId.of(CHARACTER_ID_1), ...updateParam("次郎") });

      const expected = {
        id: CHARACTER_ID_1,
        workId: WORK_ID,
        name: "次郎",
        iconId: 3,
        age: null,
        genderId: null,
        occupation: null,
        characteristic: null,
        memo: null,
        deleteFlg: false,
      };
      expect(updated._unsafeUnwrap().toSnapshot()).toEqual(expected);
      expect(aggregate.toSnapshot().characters).toEqual([
        expected,
        createCharacter(CHARACTER_ID_2, "花子").toSnapshot(),
      ]);
    });

    it("自身と同じ名前のまま更新できること", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      const updated = aggregate.update({ id: CharacterId.of(CHARACTER_ID_1), ...updateParam("太郎") });

      expect(updated.isOk()).toBe(true);
    });

    it("更新対象以外に削除されていない同名の登場人物がある場合、DUPLICATE_NAME を返し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子")],
      });

      const updated = aggregate.update({ id: CharacterId.of(CHARACTER_ID_1), ...updateParam("花子") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_NAME" });
      expect(aggregate.toSnapshot().characters).toEqual([
        createCharacter(CHARACTER_ID_1, "太郎").toSnapshot(),
        createCharacter(CHARACTER_ID_2, "花子").toSnapshot(),
      ]);
    });

    it("更新対象以外に削除済みの同名の登場人物だけがある場合、DUPLICATE_DELETED_NAME を返し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子", true)],
      });

      const updated = aggregate.update({ id: CharacterId.of(CHARACTER_ID_1), ...updateParam("花子") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_NAME" });
      expect(aggregate.toSnapshot().characters).toEqual([
        createCharacter(CHARACTER_ID_1, "太郎").toSnapshot(),
        createCharacter(CHARACTER_ID_2, "花子", true).toSnapshot(),
      ]);
    });

    it("更新対象の登場人物を保持していない場合、CHARACTER_NOT_FOUND を返し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      const updated = aggregate.update({ id: CharacterId.of(CHARACTER_ID_2), ...updateParam("次郎") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_NOT_FOUND" });
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎").toSnapshot()]);
    });

    it("更新対象の登場人物が削除済みの場合、CHARACTER_NOT_FOUND を返し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎", true)],
      });

      const updated = aggregate.update({ id: CharacterId.of(CHARACTER_ID_1), ...updateParam("次郎") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_NOT_FOUND" });
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎", true).toSnapshot()]);
    });

    it("更新対象の登場人物が見つからず、名前も重複する場合、CHARACTER_NOT_FOUND を返すこと（見つからないことを先に判定する）", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      const updated = aggregate.update({ id: CharacterId.of(CHARACTER_ID_2), ...updateParam("太郎") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_NOT_FOUND" });
    });
  });

  describe("copy", () => {
    it("コピー元の登場人物を、自身の作品に属する新しい ID の削除されていない登場人物として引数の順に末尾へ追加し、追加した登場人物を返すこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [createSourceCharacter(SOURCE_CHARACTER_ID_1, "次郎"), createSourceCharacter(SOURCE_CHARACTER_ID_2, "三郎")],
      });

      expect(result.copied.map((character) => character.toSnapshot())).toEqual([copiedSnapshot("次郎"), copiedSnapshot("三郎")]);
      expect(result.skipped).toEqual([]);
      expect(aggregate.toSnapshot()).toEqual({
        workId: WORK_ID,
        characters: [
          createCharacter(CHARACTER_ID_1, "太郎").toSnapshot(),
          copiedSnapshot("次郎"),
          copiedSnapshot("三郎"),
        ],
      });
    });

    it("追加した登場人物の ID は、コピー元の ID と異なること", () => {
      const aggregate = CharacterAggregate.reconstruct({ workId: WorkId.of(WORK_ID), characters: [] });

      const { copied: [copied] } = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [createSourceCharacter(SOURCE_CHARACTER_ID_1, "次郎")],
      });

      expect(copied?.id.value).not.toBe(SOURCE_CHARACTER_ID_1);
    });

    it("削除されていない既存の登場人物と名前が重複するコピー元の登場人物は追加せず、skipped として返すこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [createSourceCharacter(SOURCE_CHARACTER_ID_1, "太郎"), createSourceCharacter(SOURCE_CHARACTER_ID_2, "次郎")],
      });

      expect(result.copied.map((character) => character.toSnapshot())).toEqual([copiedSnapshot("次郎")]);
      expect(result.skipped.map((character) => character.toSnapshot())).toEqual([
        createSourceCharacter(SOURCE_CHARACTER_ID_1, "太郎").toSnapshot(),
      ]);
      expect(aggregate.toSnapshot().characters).toEqual([
        createCharacter(CHARACTER_ID_1, "太郎").toSnapshot(),
        copiedSnapshot("次郎"),
      ]);
    });

    it("削除済みの既存の登場人物と名前が重複するコピー元の登場人物は追加せず、skipped として返すこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎", true)],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [createSourceCharacter(SOURCE_CHARACTER_ID_1, "太郎")],
      });

      expect(result.copied).toEqual([]);
      expect(result.skipped.map((character) => character.toSnapshot())).toEqual([
        createSourceCharacter(SOURCE_CHARACTER_ID_1, "太郎").toSnapshot(),
      ]);
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎", true).toSnapshot()]);
    });

    it("skipped は引数の順に返すこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子", true)],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [
          createSourceCharacter(SOURCE_CHARACTER_ID_1, "花子"),
          createSourceCharacter(SOURCE_CHARACTER_ID_2, "次郎"),
          createSourceCharacter(SOURCE_CHARACTER_ID_3, "太郎"),
        ],
      });

      expect(result.skipped.map((character) => character.id.value)).toEqual([SOURCE_CHARACTER_ID_1, SOURCE_CHARACTER_ID_3]);
    });

    it("characters は、コピー後に保持するすべての登場人物（削除済みを含む）を1件ずつ、もともといる登場人物は自身の ID、追加した登場人物はコピー元の ID と対応させて返すこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子", true)],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [
          createSourceCharacter(SOURCE_CHARACTER_ID_1, "次郎"),
          createSourceCharacter(SOURCE_CHARACTER_ID_2, "太郎"),
          createSourceCharacter(SOURCE_CHARACTER_ID_3, "三郎"),
        ],
      });

      expect(result.characters.map(({ oldCharacterId, character }) => ({ oldCharacterId: oldCharacterId.value, name: character.name.value }))).toEqual([
        { oldCharacterId: CHARACTER_ID_1, name: "太郎" },
        { oldCharacterId: CHARACTER_ID_2, name: "花子" },
        { oldCharacterId: SOURCE_CHARACTER_ID_1, name: "次郎" },
        { oldCharacterId: SOURCE_CHARACTER_ID_3, name: "三郎" },
      ]);
      expect(result.characters.map(({ character }) => character.toSnapshot())).toEqual(aggregate.toSnapshot().characters);
    });

    it("削除済みのコピー元の登場人物が含まれる場合は throw し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      expect(() => aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [createSourceCharacter(SOURCE_CHARACTER_ID_1, "次郎"), createSourceCharacter(SOURCE_CHARACTER_ID_2, "三郎", true)],
      })).toThrow();
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎").toSnapshot()]);
    });

    it("既存の登場人物は変更しないこと", () => {
      const existing = [createCharacter(CHARACTER_ID_1, "太郎"), createCharacter(CHARACTER_ID_2, "花子", true)];
      const aggregate = CharacterAggregate.reconstruct({ workId: WorkId.of(WORK_ID), characters: existing });

      aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [createSourceCharacter(SOURCE_CHARACTER_ID_1, "次郎")],
      });

      expect(aggregate.toSnapshot().characters.slice(0, 2)).toEqual([
        createCharacter(CHARACTER_ID_1, "太郎").toSnapshot(),
        createCharacter(CHARACTER_ID_2, "花子", true).toSnapshot(),
      ]);
      expect(existing).toHaveLength(2);
    });

    it("コピー元の作品が自身の作品の場合は throw し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      expect(() => aggregate.copy({
        sourceWorkId: WorkId.of(WORK_ID),
        characters: [createCharacter(SOURCE_CHARACTER_ID_1, "次郎")],
      })).toThrow();
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎").toSnapshot()]);
    });

    it("コピー元の作品に属さない登場人物が含まれる場合は throw し、自身を変更しないこと", () => {
      const aggregate = CharacterAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        characters: [createCharacter(CHARACTER_ID_1, "太郎")],
      });

      expect(() => aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        characters: [createSourceCharacter(SOURCE_CHARACTER_ID_1, "次郎"), createCharacter(SOURCE_CHARACTER_ID_3, "三郎", false, OTHER_WORK_ID)],
      })).toThrow();
      expect(aggregate.toSnapshot().characters).toEqual([createCharacter(CHARACTER_ID_1, "太郎").toSnapshot()]);
    });
  });
});
