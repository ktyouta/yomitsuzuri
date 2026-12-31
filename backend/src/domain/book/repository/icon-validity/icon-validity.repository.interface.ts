import type { IconId } from "../../value-object";

/**
 * アイコン有効性判定リポジトリインターフェース
 */
export interface IIconValidityRepository {
  /**
   * 指定したアイコンを icon_master から取得する（論理削除されていないアイコンのみ）
   * @param iconId アイコンID
   * @returns アイコンID（該当するアイコンがない場合は null）
   */
  findIcon(iconId: IconId): Promise<IconId | null>;
}
