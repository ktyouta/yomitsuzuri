import type { BookAggregate } from "../../../../domain";

export type CreateBookResultType = {
  id: string;
  title: string;
  publishedDate: string | null;
  readingStatusId: number;
  currentPage: number | null;
  memo: string | null;
  iconId: number;
  updatedAt: string;
  works: {
    id: string;
    title: string;
    sort: number | null;
    memo: string | null;
    iconId: number;
  }[];
  authors: {
    name: string;
  }[];
  tags: {
    id: string;
    name: string;
    sort: number;
  }[];
};

/**
 * 書籍作成結果 DTO
 * 永続化した集約を唯一の情報源として組み立てる（DB の再取得はしない）。
 */
export class CreateBookResultDto {
  private readonly _value: CreateBookResultType;

  /**
   * @param book 作成した書籍集約
   */
  constructor(book: BookAggregate) {
    const snapshot = book.toSnapshot();

    this._value = {
      id: snapshot.id,
      title: snapshot.title,
      publishedDate: snapshot.publishedDate,
      readingStatusId: snapshot.readingStatusId,
      currentPage: snapshot.currentPage,
      memo: snapshot.memo,
      iconId: snapshot.iconId,
      updatedAt: snapshot.updatedAt,
      works: snapshot.works.map((e) => ({
        id: e.id,
        title: e.title,
        sort: e.sort,
        memo: e.memo,
        iconId: e.iconId,
      })),
      authors: snapshot.authors.map((e) => ({
        name: e.name,
      })),
      // 書籍タグの ID ではなくタグの ID を返す（画面は既存のタグを ID で指定するため）
      tags: snapshot.tags.map((e) => ({
        id: e.tagId,
        name: e.name,
        sort: e.sortOrder
      })),
    };
  }

  get value(): CreateBookResultType {
    return this._value;
  }
}
