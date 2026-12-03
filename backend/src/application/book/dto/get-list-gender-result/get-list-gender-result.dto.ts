import type { GenderListItem } from "../../../../domain";

export type GetListGenderResultType = {
  list: {
    id: number;
    label: string;
  }[];
};

/**
 * 性別一覧取得結果 DTO
 */
export class GetListGenderResultDto {
  private readonly _value: GetListGenderResultType;

  /**
   * @param list 性別一覧（論理削除されていない性別のみ）
   */
  constructor(list: GenderListItem[]) {
    this._value = {
      list: list.map((e) => ({
        id: e.id,
        label: e.label,
      })),
    };
  }

  get value(): GetListGenderResultType {
    return this._value;
  }
}
