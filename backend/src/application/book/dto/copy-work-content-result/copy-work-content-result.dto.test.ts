import { describe, it, expect } from "vitest";
import { CopyWorkContentResultDto } from "..";
import { CharacterAge, CharacterCharacteristic, CharacterEntity, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, CharacterRelationEntity, CharacterRelationId, CharacterRelationName, EventContent, EventEntity, EventId, EventOccurredTiming, EventSortOrder, GenderId, WordEntity, WordId, WordMemo, WordPage, WordText, WorkId } from "../../../../domain";

function createCharacter(id: string, workId: string, name: string) {
  return CharacterEntity.reconstruct({
    id: CharacterId.of(id),
    workId: WorkId.of(workId),
    name: CharacterName.of(name),
    iconId: CharacterIconId.of(2),
    age: CharacterAge.of("40代"),
    genderId: GenderId.of(1),
    occupation: CharacterOccupation.of("数学教師"),
    characteristic: CharacterCharacteristic.of(null),
    memo: CharacterMemo.of("メモ"),
    deleteFlg: false,
  });
}

function createCharacterRelation(id: string, workId: string, relationName: string) {
  return CharacterRelationEntity.reconstruct({
    id: CharacterRelationId.of(id),
    workId: WorkId.of(workId),
    characterId: CharacterId.of("01BX5ZZKBKACTAV9WEVGEMMVT0"),
    targetCharacterId: CharacterId.of("01BX5ZZKBKACTAV9WEVGEMMVT2"),
    relationName: CharacterRelationName.of(relationName),
    deleteFlg: false,
  });
}

function createWord(id: string, workId: string, text: string) {
  return WordEntity.reconstruct({
    id: WordId.of(id),
    workId: WorkId.of(workId),
    text: WordText.of(text),
    memo: WordMemo.of("メモ"),
    page: WordPage.of(42),
    deleteFlg: false,
  });
}

function createEvent(id: string, workId: string, content: string, sortOrder: number) {
  return EventEntity.reconstruct({
    id: EventId.of(id),
    workId: WorkId.of(workId),
    occurredTiming: EventOccurredTiming.of("3日目の夜"),
    content: EventContent.of(content),
    sortOrder: EventSortOrder.of(sortOrder),
    deleteFlg: false,
  });
}

const NO_WORDS = { copied: [], skipped: [] };
const NO_EVENTS = { copied: [] };

describe("CopyWorkContentResultDto", () => {
  it("コピーした登場人物と、コピーしなかった登場人物からDTOを生成できること", () => {
    const dto = new CopyWorkContentResultDto({
      characters: {
        copied: [createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "石神哲哉")],
        skipped: [createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT1", "01BX5ZZKBKACTAV9WEVGEMMVS1", "湯川学")],
      },
      characterRelations: { copied: [] },
      words: NO_WORDS,
      events: NO_EVENTS,
    });

    expect(dto.value).toEqual({
      characters: {
        copied: [{
          id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
          workId: "01BX5ZZKBKACTAV9WEVGEMMVS0",
          name: "石神哲哉",
          iconId: 2,
          age: "40代",
          genderId: 1,
          occupation: "数学教師",
          characteristic: null,
          memo: "メモ",
        }],
        skipped: [{
          id: "01BX5ZZKBKACTAV9WEVGEMMVT1",
          name: "湯川学",
        }],
      },
      characterRelations: { copied: [] },
      words: { copied: [], skipped: [] },
      events: { copied: [] },
    });
  });

  it("コピーした人物関係からDTOを生成できること", () => {
    const dto = new CopyWorkContentResultDto({
      characters: { copied: [], skipped: [] },
      characterRelations: {
        copied: [createCharacterRelation("01BX5ZZKBKACTAV9WEVGEMMVR0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "隣人")],
      },
      words: NO_WORDS,
      events: NO_EVENTS,
    });

    expect(dto.value).toEqual({
      characters: { copied: [], skipped: [] },
      characterRelations: {
        copied: [{
          id: "01BX5ZZKBKACTAV9WEVGEMMVR0",
          workId: "01BX5ZZKBKACTAV9WEVGEMMVS0",
          characterId: "01BX5ZZKBKACTAV9WEVGEMMVT0",
          targetCharacterId: "01BX5ZZKBKACTAV9WEVGEMMVT2",
          relationName: "隣人",
        }],
      },
      words: { copied: [], skipped: [] },
      events: { copied: [] },
    });
  });

  it("コピーした気になるワードと、コピーしなかった気になるワードからDTOを生成できること", () => {
    const dto = new CopyWorkContentResultDto({
      characters: { copied: [], skipped: [] },
      characterRelations: { copied: [] },
      words: {
        copied: [createWord("01BX5ZZKBKACTAV9WEVGEMMVW0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "赤い手帳")],
        skipped: [createWord("01BX5ZZKBKACTAV9WEVGEMMVW1", "01BX5ZZKBKACTAV9WEVGEMMVS1", "青い封筒")],
      },
      events: NO_EVENTS,
    });

    expect(dto.value).toEqual({
      characters: { copied: [], skipped: [] },
      characterRelations: { copied: [] },
      words: {
        copied: [{
          id: "01BX5ZZKBKACTAV9WEVGEMMVW0",
          workId: "01BX5ZZKBKACTAV9WEVGEMMVS0",
          text: "赤い手帳",
          memo: "メモ",
          page: 42,
        }],
        skipped: [{
          id: "01BX5ZZKBKACTAV9WEVGEMMVW1",
          text: "青い封筒",
        }],
      },
      events: { copied: [] },
    });
  });

  it("コピーした出来事からDTOを生成できること", () => {
    const dto = new CopyWorkContentResultDto({
      characters: { copied: [], skipped: [] },
      characterRelations: { copied: [] },
      words: NO_WORDS,
      events: {
        copied: [createEvent("01BX5ZZKBKACTAV9WEVGEMMVX0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "死体が発見される", 1)],
      },
    });

    expect(dto.value).toEqual({
      characters: { copied: [], skipped: [] },
      characterRelations: { copied: [] },
      words: { copied: [], skipped: [] },
      events: {
        copied: [{
          id: "01BX5ZZKBKACTAV9WEVGEMMVX0",
          workId: "01BX5ZZKBKACTAV9WEVGEMMVS0",
          occurredTiming: "3日目の夜",
          content: "死体が発見される",
          sortOrder: 1,
        }],
      },
    });
  });

  it("渡した順のまま返すこと", () => {
    const dto = new CopyWorkContentResultDto({
      characters: {
        copied: [
          createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT2", "01BX5ZZKBKACTAV9WEVGEMMVS0", "花岡靖子"),
          createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "石神哲哉"),
        ],
        skipped: [
          createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT3", "01BX5ZZKBKACTAV9WEVGEMMVS1", "草薙俊平"),
          createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT1", "01BX5ZZKBKACTAV9WEVGEMMVS1", "湯川学"),
        ],
      },
      characterRelations: {
        copied: [
          createCharacterRelation("01BX5ZZKBKACTAV9WEVGEMMVR1", "01BX5ZZKBKACTAV9WEVGEMMVS0", "協力者"),
          createCharacterRelation("01BX5ZZKBKACTAV9WEVGEMMVR0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "隣人"),
        ],
      },
      words: {
        copied: [
          createWord("01BX5ZZKBKACTAV9WEVGEMMVW2", "01BX5ZZKBKACTAV9WEVGEMMVS0", "毒薬"),
          createWord("01BX5ZZKBKACTAV9WEVGEMMVW0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "赤い手帳"),
        ],
        skipped: [
          createWord("01BX5ZZKBKACTAV9WEVGEMMVW3", "01BX5ZZKBKACTAV9WEVGEMMVS1", "合鍵"),
          createWord("01BX5ZZKBKACTAV9WEVGEMMVW1", "01BX5ZZKBKACTAV9WEVGEMMVS1", "青い封筒"),
        ],
      },
      events: {
        copied: [
          createEvent("01BX5ZZKBKACTAV9WEVGEMMVX1", "01BX5ZZKBKACTAV9WEVGEMMVS0", "犯人が自首する", 2),
          createEvent("01BX5ZZKBKACTAV9WEVGEMMVX0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "死体が発見される", 1),
        ],
      },
    });

    expect(dto.value.characters.copied.map((character) => character.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVT2", "01BX5ZZKBKACTAV9WEVGEMMVT0"]);
    expect(dto.value.characters.skipped.map((character) => character.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVT3", "01BX5ZZKBKACTAV9WEVGEMMVT1"]);
    expect(dto.value.characterRelations.copied.map((characterRelation) => characterRelation.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVR1", "01BX5ZZKBKACTAV9WEVGEMMVR0"]);
    expect(dto.value.words.copied.map((word) => word.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVW2", "01BX5ZZKBKACTAV9WEVGEMMVW0"]);
    expect(dto.value.words.skipped.map((word) => word.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVW3", "01BX5ZZKBKACTAV9WEVGEMMVW1"]);
    expect(dto.value.events.copied.map((event) => event.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVX1", "01BX5ZZKBKACTAV9WEVGEMMVX0"]);
  });

  it("コピーしたものがない場合、空の一覧を返すこと", () => {
    const dto = new CopyWorkContentResultDto({
      characters: { copied: [], skipped: [] },
      characterRelations: { copied: [] },
      words: { copied: [], skipped: [] },
      events: { copied: [] },
    });

    expect(dto.value).toEqual({
      characters: { copied: [], skipped: [] },
      characterRelations: { copied: [] },
      words: { copied: [], skipped: [] },
      events: { copied: [] },
    });
  });
});
