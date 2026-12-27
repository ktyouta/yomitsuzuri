import type { UserId } from "../../../shared";
import type { CharacterAggregate } from "../../aggregate";
import type { CharacterEntity } from "../../entity";
import type { CharacterId } from "../../value-object";

/**
 * 登場人物更新リポジトリインターフェース
 */
export interface IUpdateCharacterRepository {
  /**
   * 登場人物が属する作品の、作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param characterId 登場人物ID
   * @returns 登場人物が属する作品の、論理削除済みを含む登場人物（指定した登場人物が存在しない・他ユーザーの書籍の登場人物・登場人物、作品または書籍が論理削除済みの場合は null）
   */
  findWorkCharacters(userId: UserId, characterId: CharacterId): Promise<CharacterAggregate | null>;

  /**
   * 登場人物更新
   * @param character 更新後の登場人物（作品内の登場人物で更新したもの）
   */
  updateCharacter(character: CharacterEntity): Promise<void>;
}
