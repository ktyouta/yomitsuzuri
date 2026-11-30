import type { UserId } from "../../../shared";
import type { BookId } from "../../value-object";

/**
 * 書籍詳細の書籍情報
 */
export type BookItem = {
  id: string;
  title: string;
  publishedDate: string | null;
  readingStatusId: number;
  // 論理削除された読書状況の場合は null
  readingStatusLabel: string | null;
  currentPage: number | null;
  memo: string | null;
  iconId: number;
  // 論理削除されたアイコンの場合は null
  icon: string | null;
  updatedAt: string;
};

/**
 * 書籍詳細の作品一覧の1件分
 */
export type WorkItem = {
  id: string;
  title: string;
  // 個別に削除した作品は null
  sort: number | null;
  memo: string | null;
  iconId: number;
  // 論理削除されたアイコンの場合は null
  icon: string | null;
  deleteFlg: boolean;
};

export type AuthorItem = {
  name: string;
}

/**
 * 書籍詳細のタグ一覧の1件分
 */
export type BookTagItem = {
  // タグの ID（書籍とタグの紐づけの ID ではない）
  id: string;
  name: string;
  sort: number;
}

/**
 * 書籍詳細取得リポジトリインターフェース
 */
export interface IGetBookRepository {
  /**
   * ユーザーの書籍を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns 書籍情報（存在しない・他ユーザーの書籍・論理削除済みの場合は null）
   */
  findBook(userId: UserId, bookId: BookId): Promise<BookItem | null>;

  /**
   * 書籍に収録された作品一覧を取得（削除されていない作品を先に、削除済みを末尾に並べ、それぞれ表示順の昇順・同じ表示順内は ID の昇順。削除済みのうち表示順が NULL のものは表示順を持つものの前に並ぶ）
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns 論理削除済みを含む作品一覧（書籍が取得対象外の場合は空配列）
   */
  findWork(userId: UserId, bookId: BookId): Promise<WorkItem[]>;

  /**
   * 書籍の著者一覧を取得（表示順の昇順・同じ表示順内は ID の昇順）
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns 著者一覧（書籍が取得対象外の場合は空配列）
   */
  findAuthor(userId: UserId, bookId: BookId): Promise<AuthorItem[]>;

  /**
   * 書籍のタグ一覧を取得（表示順の昇順・同じ表示順内は書籍とタグの紐づけの ID の昇順）
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns タグ一覧（書籍が取得対象外の場合は空配列）
   */
  findBookTag(userId: UserId, bookId: BookId): Promise<BookTagItem[]>;
}
