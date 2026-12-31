import type { GenderId } from "../../value-object";

/**
 * 性別有効性判定リポジトリインターフェース
 */
export interface IGenderValidityRepository {
  /**
   * 指定した性別を gender_master から取得する（論理削除されていない性別のみ）
   * @param genderId 性別ID（未入力（null）でないこと）
   * @returns 性別ID（該当する性別がない場合は null）
   * @throws 性別IDが未入力（null）の場合
   */
  findGender(genderId: GenderId): Promise<GenderId | null>;
}
