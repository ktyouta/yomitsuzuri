import type { WorkType } from "../../../../domain";

export type GetWorkResultType = {
  id: string;
  bookId: string;
  bookTitle: string;
  title: string;
  memo: string | null;
  iconId: number;
  icon: string | null;
  updatedAt: string;
  deleteFlg: boolean;
};

/**
 * 作品詳細取得結果 DTO
 */
export class GetWorkResultDto {
  private readonly _value: GetWorkResultType;

  /**
   * @param work 作品情報
   */
  constructor(work: WorkType) {
    this._value = {
      id: work.id,
      bookId: work.bookId,
      bookTitle: work.bookTitle,
      title: work.title,
      memo: work.memo,
      iconId: work.iconId,
      icon: work.icon,
      updatedAt: work.updatedAt,
      deleteFlg: work.deleteFlg,
    };
  }

  get value(): GetWorkResultType {
    return this._value;
  }
}
