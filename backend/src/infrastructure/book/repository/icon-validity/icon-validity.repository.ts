import { and, eq } from "drizzle-orm";
import { IconId, type IIconValidityRepository } from "../../../../domain";
import type { Database } from "../../../db";
import { iconMaster } from "../../../db";

/**
 * アイコン有効性判定リポジトリ実装
 */
export class IconValidityRepository implements IIconValidityRepository {
  constructor(private readonly db: Database) { }

  /**
   * 指定したアイコンを icon_master から取得する（論理削除されていないアイコンのみ）
   * @param iconId アイコンID
   * @returns アイコンID（該当するアイコンがない場合は null）
   */
  async findIcon(iconId: IconId): Promise<IconId | null> {
    const [icon] = await this.db
      .select({ id: iconMaster.id })
      .from(iconMaster)
      .where(and(
        eq(iconMaster.id, iconId.value),
        eq(iconMaster.deleteFlg, false),
      ));

    return icon ? IconId.of(icon.id) : null;
  }
}
