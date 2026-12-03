import type { IconListItem } from "../../../../domain";

export type GetListIconResultType = {
  list: {
    id: number;
    emoji: string;
  }[];
};

/**
 * アイコン一覧取得結果 DTO
 */
export class GetListIconResultDto {
  private readonly _value: GetListIconResultType;

  /**
   * @param list アイコン一覧（論理削除されていないアイコンのみ）
   */
  constructor(list: IconListItem[]) {
    this._value = {
      list: list.map((e) => ({
        id: e.id,
        emoji: e.emoji,
      })),
    };
  }

  get value(): GetListIconResultType {
    return this._value;
  }
}
