import type { ReadingStatusListItem } from "../../../../domain";

export type GetListReadingStatusResultType = {
  list: {
    id: number;
    label: string;
  }[];
};

/**
 * 読書状況一覧取得結果 DTO
 */
export class GetListReadingStatusResultDto {
  private readonly _value: GetListReadingStatusResultType;

  /**
   * @param list 読書状況一覧（論理削除されていない読書状況のみ）
   */
  constructor(list: ReadingStatusListItem[]) {
    this._value = {
      list: list.map((e) => ({
        id: e.id,
        label: e.label,
      })),
    };
  }

  get value(): GetListReadingStatusResultType {
    return this._value;
  }
}
