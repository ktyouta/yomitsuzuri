import type { BookTagListItem } from "../../../../domain";

export type GetListBookTagResultType = {
  list: {
    id: string;
    name: string;
  }[];
};

/**
 * 削除されていない書籍のタグ一覧取得結果 DTO
 */
export class GetListBookTagResultDto {
  private readonly _value: GetListBookTagResultType;

  /**
   * @param list 削除されていない書籍に紐づくタグ一覧
   */
  constructor(list: BookTagListItem[]) {
    this._value = {
      list: list.map((e) => ({
        id: e.id,
        name: e.name,
      })),
    };
  }

  get value(): GetListBookTagResultType {
    return this._value;
  }
}
