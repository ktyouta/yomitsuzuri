import { and, eq } from "drizzle-orm";
import { GenderId, type IGenderValidityRepository } from "../../../../domain";
import type { Database } from "../../../db";
import { genderMaster } from "../../../db";

/**
 * 性別有効性判定リポジトリ実装
 */
export class GenderValidityRepository implements IGenderValidityRepository {
  constructor(private readonly db: Database) { }

  /**
   * 指定した性別を gender_master から取得する（論理削除されていない性別のみ）
   * @param genderId 性別ID（未入力（null）でないこと）
   * @returns 性別ID（該当する性別がない場合は null）
   * @throws 性別IDが未入力（null）の場合
   */
  async findGender(genderId: GenderId): Promise<GenderId | null> {
    const value = genderId.value;
    if (value === null) {
      throw new Error(`未入力の性別IDは判定できません。`);
    }

    const [gender] = await this.db
      .select({ id: genderMaster.id })
      .from(genderMaster)
      .where(and(
        eq(genderMaster.id, value),
        eq(genderMaster.deleteFlg, false),
      ));

    return gender ? GenderId.of(gender.id) : null;
  }
}
