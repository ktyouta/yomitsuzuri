import type { CharacterEntity, CharacterRelationEntity, EventEntity, WordEntity } from "../../../../domain";

type CopyWorkContentResultParamType = {
  characters: {
    copied: CharacterEntity[];
    skipped: CharacterEntity[];
  };
  characterRelations: {
    copied: CharacterRelationEntity[];
  };
  words: {
    copied: WordEntity[];
    skipped: WordEntity[];
  };
  events: {
    copied: EventEntity[];
  };
};

export type CopyWorkContentResultType = {
  characters: {
    copied: {
      id: string;
      workId: string;
      name: string;
      iconId: number;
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
  // 人物関係のコピー（CharacterRelationAggregate の copy）が返す、追加した人物関係だけを返す
  characterRelations: {
    copied: {
      id: string;
      workId: string;
      characterId: string;
      targetCharacterId: string;
      relationName: string;
    }[];
  };
  words: {
    copied: {
      id: string;
      workId: string;
      text: string;
      memo: string | null;
      page: number | null;
    }[];
    // 同じワードがあったためコピーしなかった、コピー元の気になるワード
    skipped: {
      id: string;
      text: string;
    }[];
  };
  // 出来事は重複を理由にコピーしないことがないため、コピーしたものだけを返す
  events: {
    copied: {
      id: string;
      workId: string;
      occurredTiming: string | null;
      content: string;
      sortOrder: number | null;
    }[];
  };
};

/**
 * 作品の内容コピー結果 DTO
 * 永続化したエンティティを唯一の情報源として組み立てる（DB の再取得はしない）。
 * コピーしなかった登場人物・気になるワードを画面で伝えられるよう、コピーしたものと分けて返す。
 */
export class CopyWorkContentResultDto {
  private readonly _value: CopyWorkContentResultType;

  /**
   * @param params コピーした登場人物・人物関係・気になるワード・出来事と、コピーしなかった登場人物・気になるワード（いずれも渡した順で返す）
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
            iconId: snapshot.iconId,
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
      characterRelations: {
        copied: params.characterRelations.copied.map((characterRelation) => {
          const snapshot = characterRelation.toSnapshot();

          return {
            id: snapshot.id,
            workId: snapshot.workId,
            characterId: snapshot.characterId,
            targetCharacterId: snapshot.targetCharacterId,
            relationName: snapshot.relationName,
          };
        }),
      },
      words: {
        copied: params.words.copied.map((word) => {
          const snapshot = word.toSnapshot();

          return {
            id: snapshot.id,
            workId: snapshot.workId,
            text: snapshot.text,
            memo: snapshot.memo,
            page: snapshot.page,
          };
        }),
        skipped: params.words.skipped.map((word) => {
          const snapshot = word.toSnapshot();

          return {
            id: snapshot.id,
            text: snapshot.text,
          };
        }),
      },
      events: {
        copied: params.events.copied.map((event) => {
          const snapshot = event.toSnapshot();

          return {
            id: snapshot.id,
            workId: snapshot.workId,
            occurredTiming: snapshot.occurredTiming,
            content: snapshot.content,
            sortOrder: snapshot.sortOrder,
          };
        }),
      },
    };
  }

  get value(): CopyWorkContentResultType {
    return this._value;
  }
}
