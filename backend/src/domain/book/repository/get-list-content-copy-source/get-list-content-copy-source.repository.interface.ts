import type { UserId } from "../../../shared";
import type { ContentCopySourceListPagination, WorkId } from "../../value-object";

/**
 * コピー元の作品一覧の検索条件
 */
export type ContentCopySourceListQueryType = {
  // 作品名または書籍名に部分一致する作品に絞り込む（省略・空文字の場合は絞り込まない）
  keyword?: string;
  page: ContentCopySourceListPagination;
};

/**
 * コピー元の作品一覧の1件分
 */
export type CopyWorkItem = {
  bookTitle: string;
  workId: string;
  workTitle: string;
  // 論理削除されたアイコンの場合は null
  icon: string | null;
};

/**
 * コピー元の作品一覧取得リポジトリインターフェース
 */
export interface IGetListContentCopySourceRepository {
  /**
   * コピー先の作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID
   * @returns 作品の ID（作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は null）
   */
  findWork(userId: UserId, workId: WorkId): Promise<{ id: string } | null>;

  /**
   * コピー元に選べる作品の一覧を取得（更新日時の降順・同じ更新日時内は ID の降順）
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID（一覧から除く）
   * @param query 検索条件（取得するページ番号を含む）
   * @param pageSize 1ページあたりの最大取得件数
   * @returns 検索条件に合う作品のうち指定ページの一覧（作品または書籍が論理削除済みのものは含まない）
   */
  findSourceWorkList(userId: UserId, workId: WorkId, query: ContentCopySourceListQueryType, pageSize: number): Promise<CopyWorkItem[]>;

  /**
   * コピー元に選べる作品のうち検索条件に合う件数を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID（件数から除く）
   * @param query 検索条件（ページ番号は使わない）
   * @returns ページング適用前の件数（作品または書籍が論理削除済みのものは含まない）
   */
  countSourceWork(userId: UserId, workId: WorkId, query: ContentCopySourceListQueryType): Promise<number>;
}
