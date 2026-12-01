import type { DeletedBookTagListItem } from "../../../../domain";

export type GetListDeletedBookTagResultType = {
  list: {
    id: string;
    name: string;
  }[];
};

/**
 * 削除済みの書籍のタグ一覧取得結果 DTO
 */
export class GetListDeletedBookTagResultDto {
  private readonly _value: GetListDeletedBookTagResultType;

  /**
   * @param list 削除済みの書籍に紐づくタグ一覧
   */
  constructor(list: DeletedBookTagListItem[]) {
    this._value = {
      list: list.map((e) => ({
        id: e.id,
        name: e.name,
      })),
    };
  }

  get value(): GetListDeletedBookTagResultType {
    return this._value;
  }
}
