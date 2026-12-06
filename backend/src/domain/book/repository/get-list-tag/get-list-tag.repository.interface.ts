import type { UserId } from "../../../shared";

/**
 * タグ一覧の1件分
 */
export type TagListItem = {
  id: string;
  name: string;
};

/**
 * タグ一覧取得リポジトリインターフェース
 */
export interface IGetListTagRepository {
  /**
   * ユーザーのすべてのタグ一覧を取得（削除済みの書籍だけに紐づくタグも含む。更新日時の降順・同じ更新日時内は ID の降順）
   * @param userId タグを所有するユーザーID
   * @returns タグ一覧（該当するタグがない場合は空配列）
   */
  findTagList(userId: UserId): Promise<TagListItem[]>;
}
