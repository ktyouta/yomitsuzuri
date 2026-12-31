import type { CharacterIconListItem } from "../../../../domain";

export type GetListCharacterIconResultType = {
  list: {
    id: number;
    emoji: string;
  }[];
};

/**
 * 登場人物アイコン一覧取得結果 DTO
 */
export class GetListCharacterIconResultDto {
  private readonly _value: GetListCharacterIconResultType;

  /**
   * @param list 登場人物アイコン一覧（論理削除されていないアイコンのみ）
   */
  constructor(list: CharacterIconListItem[]) {
    this._value = {
      list: list.map((e) => ({
        id: e.id,
        emoji: e.emoji,
      })),
    };
  }

  get value(): GetListCharacterIconResultType {
    return this._value;
  }
}
