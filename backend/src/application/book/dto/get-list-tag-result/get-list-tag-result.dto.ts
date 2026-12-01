import type { TagListItem } from "../../../../domain";

export type GetListTagResultType = {
  list: {
    id: string;
    name: string;
  }[];
};

/**
 * タグ一覧取得結果 DTO
 */
export class GetListTagResultDto {
  private readonly _value: GetListTagResultType;

  /**
   * @param list タグ一覧（削除されていない書籍に紐づくタグのみ）
   */
  constructor(list: TagListItem[]) {
    this._value = {
      list: list.map((e) => ({
        id: e.id,
        name: e.name,
      })),
    };
  }

  get value(): GetListTagResultType {
    return this._value;
  }
}
