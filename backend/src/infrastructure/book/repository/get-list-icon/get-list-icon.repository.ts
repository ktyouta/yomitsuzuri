import { asc, eq } from "drizzle-orm";
import type { IconListItem, IGetListIconRepository } from "../../../../domain";
import type { Database } from "../../../db";
import { iconMaster } from "../../../db";

/**
 * アイコン一覧取得リポジトリ実装
 */
export class GetListIconRepository implements IGetListIconRepository {
  constructor(private readonly db: Database) { }

  /**
   * 選択できるアイコン一覧を取得（論理削除されていないアイコンのみ。ID の昇順）
   * @returns アイコン一覧（該当するアイコンがない場合は空配列）
   */
  async findIconList(): Promise<IconListItem[]> {
    return this.db
      .select({
        id: iconMaster.id,
        emoji: iconMaster.emoji,
      })
      .from(iconMaster)
      .where(eq(iconMaster.deleteFlg, false))
      .orderBy(asc(iconMaster.id));
  }
}
