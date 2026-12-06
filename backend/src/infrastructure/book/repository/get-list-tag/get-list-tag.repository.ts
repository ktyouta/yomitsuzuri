import { desc, eq } from "drizzle-orm";
import type { IGetListTagRepository, TagListItem, UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { tagMaster } from "../../../db";

/**
 * タグ一覧取得リポジトリ実装
 */
export class GetListTagRepository implements IGetListTagRepository {
  constructor(private readonly db: Database) { }

  /**
   * ユーザーのすべてのタグ一覧を取得（削除済みの書籍だけに紐づくタグも含む。更新日時の降順・同じ更新日時内は ID の降順）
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
      .where(eq(tagMaster.userId, userId.value))
      .orderBy(desc(tagMaster.updatedAt), desc(tagMaster.id));
  }
}
