import { asc, eq } from "drizzle-orm";
import type { GenderListItem, IGetListGenderRepository } from "../../../../domain";
import type { Database } from "../../../db";
import { genderMaster } from "../../../db";

/**
 * 性別一覧取得リポジトリ実装
 */
export class GetListGenderRepository implements IGetListGenderRepository {
  constructor(private readonly db: Database) { }

  /**
   * 選択できる性別一覧を取得（論理削除されていない性別のみ。ID の昇順）
   * @returns 性別一覧（該当する性別がない場合は空配列）
   */
  async findGenderList(): Promise<GenderListItem[]> {
    return this.db
      .select({
        id: genderMaster.id,
        label: genderMaster.label,
      })
      .from(genderMaster)
      .where(eq(genderMaster.deleteFlg, false))
      .orderBy(asc(genderMaster.id));
  }
}
