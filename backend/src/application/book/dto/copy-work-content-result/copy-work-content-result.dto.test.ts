import { describe, it, expect } from "vitest";
import { CopyWorkContentResultDto } from "..";
import { CharacterAge, CharacterCharacteristic, CharacterEntity, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, WordEntity, WordId, WordMemo, WordPage, WordText, WorkId } from "../../../../domain";

function createCharacter(id: string, workId: string, name: string) {
  return CharacterEntity.reconstruct({
    id: CharacterId.of(id),
    workId: WorkId.of(workId),
    name: CharacterName.of(name),
    age: CharacterAge.of("40代"),
    genderId: GenderId.of(1),
    occupation: CharacterOccupation.of("数学教師"),
    characteristic: CharacterCharacteristic.of(null),
    memo: CharacterMemo.of("メモ"),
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

const NO_WORDS = { copied: [], skipped: [] };

describe("CopyWorkContentResultDto", () => {
  it("コピーした登場人物と、コピーしなかった登場人物からDTOを生成できること", () => {
    const dto = new CopyWorkContentResultDto({
      characters: {
        copied: [createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "石神哲哉")],
        skipped: [createCharacter("01BX5ZZKBKACTAV9WEVGEMMVT1", "01BX5ZZKBKACTAV9WEVGEMMVS1", "湯川学")],
      },
      words: NO_WORDS,
    });

    expect(dto.value).toEqual({
      characters: {
        copied: [{
          id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
          workId: "01BX5ZZKBKACTAV9WEVGEMMVS0",
          name: "石神哲哉",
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
      words: { copied: [], skipped: [] },
    });
  });

  it("コピーした気になるワードと、コピーしなかった気になるワードからDTOを生成できること", () => {
    const dto = new CopyWorkContentResultDto({
      characters: { copied: [], skipped: [] },
      words: {
        copied: [createWord("01BX5ZZKBKACTAV9WEVGEMMVW0", "01BX5ZZKBKACTAV9WEVGEMMVS0", "赤い手帳")],
        skipped: [createWord("01BX5ZZKBKACTAV9WEVGEMMVW1", "01BX5ZZKBKACTAV9WEVGEMMVS1", "青い封筒")],
      },
    });

    expect(dto.value).toEqual({
      characters: { copied: [], skipped: [] },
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
    });

    expect(dto.value.characters.copied.map((character) => character.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVT2", "01BX5ZZKBKACTAV9WEVGEMMVT0"]);
    expect(dto.value.characters.skipped.map((character) => character.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVT3", "01BX5ZZKBKACTAV9WEVGEMMVT1"]);
    expect(dto.value.words.copied.map((word) => word.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVW2", "01BX5ZZKBKACTAV9WEVGEMMVW0"]);
    expect(dto.value.words.skipped.map((word) => word.id)).toEqual(["01BX5ZZKBKACTAV9WEVGEMMVW3", "01BX5ZZKBKACTAV9WEVGEMMVW1"]);
  });

  it("コピーしたものがない場合、空の一覧を返すこと", () => {
    const dto = new CopyWorkContentResultDto({
      characters: { copied: [], skipped: [] },
      words: { copied: [], skipped: [] },
    });

    expect(dto.value).toEqual({
      characters: { copied: [], skipped: [] },
      words: { copied: [], skipped: [] },
    });
  });
});
