import type { UserId } from "../../../shared";

/**
 * 削除されていない書籍のタグ一覧の1件分
 */
export type BookTagListItem = {
  id: string;
  name: string;
};

/**
 * 削除されていない書籍のタグ一覧取得リポジトリインターフェース
 */
export interface IGetListBookTagRepository {
  /**
   * ユーザーの削除されていない書籍に紐づくタグ一覧を取得（更新日時の降順・同じ更新日時内は ID の降順）
   * @param userId タグを所有するユーザーID
   * @returns タグ一覧（該当するタグがない場合は空配列）
   */
  findBookTagList(userId: UserId): Promise<BookTagListItem[]>;
}
