import type { UserId } from "../../../shared";

/**
 * 削除済みの書籍のタグ一覧の1件分
 */
export type DeletedBookTagListItem = {
  id: string;
  name: string;
};

/**
 * 削除済みの書籍のタグ一覧取得リポジトリインターフェース
 */
export interface IGetListDeletedBookTagRepository {
  /**
   * ユーザーの削除済みの書籍に紐づくタグ一覧を取得（更新日時の降順・同じ更新日時内は ID の降順）
   * @param userId タグを所有するユーザーID
   * @returns タグ一覧（該当するタグがない場合は空配列）
   */
  findDeletedBookTagList(userId: UserId): Promise<DeletedBookTagListItem[]>;
}
