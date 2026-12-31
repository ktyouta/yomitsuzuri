import type { UserId } from "../../../shared";
import type { WorkId } from "../../value-object";

/**
 * 人物相関図の関係（線）の1件分
 */
export type CharacterRelationGraphRelation = {
  id: string;
  characterId: string;
  targetCharacterId: string;
  relationName: string;
};

/**
 * 人物相関図取得リポジトリインターフェース
 */
export interface IGetCharacterRelationGraphRepository {
  /**
   * ユーザーの作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品の ID と作品名（作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は null）
   */
  findWork(userId: UserId, workId: WorkId): Promise<{ id: string; title: string } | null>;

  /**
   * 作品の登場人物一覧を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 登場人物が属する作品ID
   * @returns 論理削除されていない登場人物の一覧（作品が取得対象外の場合は空配列）
   */
  findCharacter(userId: UserId, workId: WorkId): Promise<{ id: string; name: string; icon: string | null; occupation: string | null }[]>;

  /**
   * 作品の登場人物関係一覧を、ID の昇順で取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 関係が属する作品ID
   * @returns 論理削除されていない関係の一覧。人物または相手が論理削除されている関係は含まない（作品が取得対象外の場合は空配列）
   */
  findCharacterRelation(userId: UserId, workId: WorkId): Promise<CharacterRelationGraphRelation[]>;
}
