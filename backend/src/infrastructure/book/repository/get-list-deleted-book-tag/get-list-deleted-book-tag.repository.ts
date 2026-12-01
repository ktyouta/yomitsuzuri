import { and, desc, eq, exists } from "drizzle-orm";
import type { DeletedBookTagListItem, IGetListDeletedBookTagRepository, UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTagTransaction, tagMaster } from "../../../db";

/**
 * 削除済みの書籍のタグ一覧取得リポジトリ実装
 */
export class GetListDeletedBookTagRepository implements IGetListDeletedBookTagRepository {
  constructor(private readonly db: Database) { }

  /**
   * ユーザーの削除済みの書籍に紐づくタグ一覧を取得（更新日時の降順・同じ更新日時内は ID の降順）
   * @param userId タグを所有するユーザーID
   * @returns タグ一覧（該当するタグがない場合は空配列）
   */
  async findDeletedBookTagList(userId: UserId): Promise<DeletedBookTagListItem[]> {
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
            .where(and(eq(bookTagTransaction.tagId, tagMaster.id), eq(bookTagTransaction.deleteFlg, true)))
        )
      ))
      .orderBy(desc(tagMaster.updatedAt), desc(tagMaster.id));
  }
}
