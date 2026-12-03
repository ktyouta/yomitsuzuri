import { asc, eq } from "drizzle-orm";
import type { IGetListReadingStatusRepository, ReadingStatusListItem } from "../../../../domain";
import type { Database } from "../../../db";
import { readingStatusMaster } from "../../../db";

/**
 * 読書状況一覧取得リポジトリ実装
 */
export class GetListReadingStatusRepository implements IGetListReadingStatusRepository {
  constructor(private readonly db: Database) { }

  /**
   * 選択できる読書状況一覧を取得（論理削除されていない読書状況のみ。ID の昇順）
   * @returns 読書状況一覧（該当する読書状況がない場合は空配列）
   */
  async findReadingStatusList(): Promise<ReadingStatusListItem[]> {
    return this.db
      .select({
        id: readingStatusMaster.id,
        label: readingStatusMaster.label,
      })
      .from(readingStatusMaster)
      .where(eq(readingStatusMaster.deleteFlg, false))
      .orderBy(asc(readingStatusMaster.id));
  }
}
