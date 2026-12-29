import type { CopyWorkItem } from "../../../../domain";

export type GetListContentCopySourceResultType = {
  list: {
    id: string;
    title: string;
    icon: string | null;
    bookTitle: string;
  }[];
  total: number;
  totalPages: number;
};

/**
 * コピー元の作品一覧取得結果 DTO
 */
export class GetListContentCopySourceResultDto {
  private readonly _value: GetListContentCopySourceResultType;

  /**
   * @param list 現在のページの作品一覧
   * @param total 全件数
   * @param totalPages 総ページ数
   */
  constructor(list: CopyWorkItem[], total: number, totalPages: number) {
    this._value = {
      list: list.map((e) => ({
        id: e.workId,
        title: e.workTitle,
        icon: e.icon,
        bookTitle: e.bookTitle,
      })),
      total,
      totalPages,
    };
  }

  get value(): GetListContentCopySourceResultType {
    return this._value;
  }
}
