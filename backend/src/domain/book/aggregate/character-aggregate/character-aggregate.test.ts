import { describe, it, expect } from "vitest";
import { CharacterAggregate } from "..";
import { CharacterEntity } from "../../entity";
import { CharacterAge, CharacterCharacteristic, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, WorkId } from "../../value-object";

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
    age: "40代",
    genderId: 1,
    occupation: "執事",
    characteristic: "几帳面",
    memo: "鍵を管理している",
    deleteFlg: false,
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
