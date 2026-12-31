import { asc, eq } from "drizzle-orm";
import type { CharacterIconListItem, IGetListCharacterIconRepository } from "../../../../domain";
import type { Database } from "../../../db";
import { characterIconMaster } from "../../../db";

/**
 * 登場人物アイコン一覧取得リポジトリ実装
 */
export class GetListCharacterIconRepository implements IGetListCharacterIconRepository {
  constructor(private readonly db: Database) { }

  /**
   * 選択できる登場人物アイコン一覧を取得（論理削除されていないアイコンのみ。ID の昇順）
   * @returns 登場人物アイコン一覧（該当するアイコンがない場合は空配列）
   */
  async findCharacterIconList(): Promise<CharacterIconListItem[]> {
    return this.db
      .select({
        id: characterIconMaster.id,
        emoji: characterIconMaster.emoji,
      })
      .from(characterIconMaster)
      .where(eq(characterIconMaster.deleteFlg, false))
      .orderBy(asc(characterIconMaster.id));
  }
}
