import type { ReadingStatusId } from "../../value-object";

/**
 * 読書状況有効性判定リポジトリインターフェース
 */
export interface IReadingStatusValidityRepository {
  /**
   * 指定した読書状況を reading_status_master から取得する（論理削除されていない読書状況のみ）
   * @param readingStatusId 読書状況ID
   * @returns 読書状況ID（該当する読書状況がない場合は null）
   */
  findReadingStatus(readingStatusId: ReadingStatusId): Promise<ReadingStatusId | null>;
}
