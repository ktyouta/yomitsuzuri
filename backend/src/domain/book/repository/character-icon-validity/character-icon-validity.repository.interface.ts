import type { CharacterIconId } from "../../value-object";

/**
 * 登場人物アイコン有効性判定リポジトリインターフェース
 */
export interface ICharacterIconValidityRepository {
  /**
   * 指定した登場人物アイコンを character_icon_master から取得する（論理削除されていないアイコンのみ）
   * @param iconId 登場人物アイコンID
   * @returns 登場人物アイコンID（該当するアイコンがない場合は null）
   */
  findCharacterIcon(iconId: CharacterIconId): Promise<CharacterIconId | null>;
}
