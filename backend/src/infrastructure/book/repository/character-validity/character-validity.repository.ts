import { and, eq, inArray } from "drizzle-orm";
import type { CharacterValidityTarget, ICharacterValidityRepository, UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, characterTransaction, workTransaction } from "../../../db";

/**
 * 登場人物有効性判定リポジトリ実装
 */
export class CharacterValidityRepository implements ICharacterValidityRepository {
  constructor(private readonly db: Database) { }

  /**
   * 人物・相手のうち、有効な登場人物を取得する
   * @param userId 書籍を所有するユーザーID
   * @param target 判定対象の作品・人物・相手
   * @returns 判定対象の作品に属する登場人物の ID 一覧（他ユーザーの書籍の登場人物・登場人物、作品または書籍が論理削除済みのものは含まない）
   */
  async findCharacters(userId: UserId, target: CharacterValidityTarget): Promise<{ id: string }[]> {
    return this.db
      .select({
        id: characterTransaction.id,
      })
      .from(characterTransaction)
      // 他ユーザー・論理削除済みの作品や書籍の登場人物を返さないため、作品・書籍側の条件で絞り込む
      .innerJoin(workTransaction, eq(characterTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        inArray(characterTransaction.id, [target.characterId.value, target.targetCharacterId.value]),
        eq(characterTransaction.workId, target.workId.value),
        eq(characterTransaction.deleteFlg, false),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));
  }
}
