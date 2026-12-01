import { and, desc, eq, exists } from "drizzle-orm";
import type { IGetListTagRepository, TagListItem, UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTagTransaction, tagMaster } from "../../../db";

/**
 * タグ一覧取得リポジトリ実装
 */
export class GetListTagRepository implements IGetListTagRepository {
  constructor(private readonly db: Database) { }

  /**
   * ユーザーのタグ一覧を取得（削除されていない書籍に紐づくタグのみ。更新日時の降順・同じ更新日時内は ID の降順）
   * @param userId タグを所有するユーザーID
   * @returns タグ一覧（該当するタグがない場合は空配列）
   */
  async findTagList(userId: UserId): Promise<TagListItem[]> {
    return this.db
      .select({
        id: tagMaster.id,
        name: tagMaster.name,
      })
      .from(tagMaster)
      .where(and(
        eq(tagMaster.userId, userId.value),
        exists(
          this.db
            .select({ id: bookTagTransaction.id })
            .from(bookTagTransaction)
            // 書籍の削除時に紐づけも論理削除されるため、紐づけの削除フラグで削除済みの書籍だけに紐づくタグを除く
            .where(and(eq(bookTagTransaction.tagId, tagMaster.id), eq(bookTagTransaction.deleteFlg, false)))
        )
      ))
      .orderBy(desc(tagMaster.updatedAt), desc(tagMaster.id));
  }
}
