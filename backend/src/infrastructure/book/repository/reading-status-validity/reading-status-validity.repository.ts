import { and, eq } from "drizzle-orm";
import { ReadingStatusId, type IReadingStatusValidityRepository } from "../../../../domain";
import type { Database } from "../../../db";
import { readingStatusMaster } from "../../../db";

/**
 * 読書状況有効性判定リポジトリ実装
 */
export class ReadingStatusValidityRepository implements IReadingStatusValidityRepository {
  constructor(private readonly db: Database) { }

  /**
   * 指定した読書状況を reading_status_master から取得する（論理削除されていない読書状況のみ）
   * @param readingStatusId 読書状況ID
   * @returns 読書状況ID（該当する読書状況がない場合は null）
   */
  async findReadingStatus(readingStatusId: ReadingStatusId): Promise<ReadingStatusId | null> {
    const [readingStatus] = await this.db
      .select({ id: readingStatusMaster.id })
      .from(readingStatusMaster)
      .where(and(
        eq(readingStatusMaster.id, readingStatusId.value),
        eq(readingStatusMaster.deleteFlg, false),
      ));

    return readingStatus ? ReadingStatusId.of(readingStatus.id) : null;
  }
}
