import type { CharacterEntity } from "../../../../domain";

type CopyWorkContentResultParamType = {
  characters: {
    copied: CharacterEntity[];
    skipped: CharacterEntity[];
  }
};

export type CopyWorkContentResultType = {
  characters: {
    copied: {
      id: string;
      workId: string;
      name: string;
      age: string | null;
      genderId: number | null;
      occupation: string | null;
      characteristic: string | null;
      memo: string | null;
    }[];
    // 名前が重複したためコピーしなかった、コピー元の登場人物
    skipped: {
      id: string;
      name: string;
    }[];
  };
};

/**
 * 作品の内容コピー結果 DTO
 * 永続化したエンティティを唯一の情報源として組み立てる（DB の再取得はしない）。
 * コピーしなかった登場人物を画面で伝えられるよう、コピーしたものと分けて返す。
 */
export class CopyWorkContentResultDto {
  private readonly _value: CopyWorkContentResultType;

  /**
   * @param params コピーした登場人物・出来事と、コピーしなかった登場人物（いずれも渡した順で返す）
   */
  constructor(params: CopyWorkContentResultParamType) {
    this._value = {
      characters: {
        copied: params.characters.copied.map((character) => {
          const snapshot = character.toSnapshot();

          return {
            id: snapshot.id,
            workId: snapshot.workId,
            name: snapshot.name,
            age: snapshot.age,
            genderId: snapshot.genderId,
            occupation: snapshot.occupation,
            characteristic: snapshot.characteristic,
            memo: snapshot.memo,
          };
        }),
        skipped: params.characters.skipped.map((character) => {
          const snapshot = character.toSnapshot();

          return {
            id: snapshot.id,
            name: snapshot.name,
          };
        }),
      },
    };
  }

  get value(): CopyWorkContentResultType {
    return this._value;
  }
}
