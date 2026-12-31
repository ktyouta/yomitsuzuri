import { and, eq } from "drizzle-orm";
import { CharacterIconId, type ICharacterIconValidityRepository } from "../../../../domain";
import type { Database } from "../../../db";
import { characterIconMaster } from "../../../db";

/**
 * 登場人物アイコン有効性判定リポジトリ実装
 */
export class CharacterIconValidityRepository implements ICharacterIconValidityRepository {
  constructor(private readonly db: Database) { }

  /**
   * 指定した登場人物アイコンを character_icon_master から取得する（論理削除されていないアイコンのみ）
   * @param iconId 登場人物アイコンID
   * @returns 登場人物アイコンID（該当するアイコンがない場合は null）
   */
  async findCharacterIcon(iconId: CharacterIconId): Promise<CharacterIconId | null> {
    const [icon] = await this.db
      .select({ id: characterIconMaster.id })
      .from(characterIconMaster)
      .where(and(
        eq(characterIconMaster.id, iconId.value),
        eq(characterIconMaster.deleteFlg, false),
      ));

    return icon ? CharacterIconId.of(icon.id) : null;
  }
}
