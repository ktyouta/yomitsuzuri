import type { UserId } from "../../../shared";
import type { CharacterId, WorkId } from "../../value-object";

/**
 * 有効性を判定する登場人物（作品と、その作品の登場人物同士の関係の人物・相手）
 */
export type CharacterValidityTarget = {
  workId: WorkId;
  characterId: CharacterId;
  targetCharacterId: CharacterId;
};

/**
 * 登場人物有効性判定リポジトリインターフェース
 */
export interface ICharacterValidityRepository {
  /**
   * 人物・相手のうち、有効な登場人物を取得する
   * @param userId 書籍を所有するユーザーID
   * @param target 判定対象の作品・人物・相手
   * @returns 判定対象の作品に属する登場人物の ID 一覧（他ユーザーの書籍の登場人物・登場人物、作品または書籍が論理削除済みのものは含まない）
   */
  findCharacters(userId: UserId, target: CharacterValidityTarget): Promise<{ id: string }[]>;
}
