import { and, asc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import type { CharacterRelationGraphRelation, IGetCharacterRelationGraphRepository, UserId, WorkId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, characterIconMaster, characterRelationTransaction, characterTransaction, workTransaction } from "../../../db";

// 関係の相手側の登場人物として、同じテーブルをもう一度 JOIN するための別名
const targetCharacterTransaction = alias(characterTransaction, "target_character_transaction");

/**
 * 人物相関図取得リポジトリ実装
 */
export class GetCharacterRelationGraphRepository implements IGetCharacterRelationGraphRepository {
  constructor(private readonly db: Database) { }

  async findWork(userId: UserId, workId: WorkId): Promise<{ id: string; title: string; } | null> {
    const [work] = await this.db
      .select({
        id: workTransaction.id,
        title: workTransaction.title,
      })
      .from(workTransaction)
      // 他ユーザー・論理削除済みの書籍の作品を返さないため、書籍側の条件で絞り込む
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(this.buildWorkCondition(userId, workId));

    return work ?? null;
  }

  async findCharacter(userId: UserId, workId: WorkId): Promise<{ id: string; name: string; icon: string | null; occupation: string | null }[]> {
    return this.db
      .select({
        id: characterTransaction.id,
        name: characterTransaction.name,
        icon: characterIconMaster.emoji,
        occupation: characterTransaction.occupation,
      })
      .from(characterTransaction)
      // 他ユーザー・論理削除済みの作品・書籍の登場人物を返さないため、作品・書籍側の条件で絞り込む
      .innerJoin(workTransaction, eq(characterTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      // 論理削除されたアイコンは null として返し、表示側でデフォルトアイコンに差し替える
      .leftJoin(
        characterIconMaster,
        and(
          eq(characterTransaction.iconId, characterIconMaster.id),
          eq(characterIconMaster.deleteFlg, false)
        )
      )
      .where(and(
        this.buildWorkCondition(userId, workId),
        // 相関図には削除済みの登場人物を出さないため
        eq(characterTransaction.deleteFlg, false),
      ));
  }

  async findCharacterRelation(userId: UserId, workId: WorkId): Promise<CharacterRelationGraphRelation[]> {
    return this.db
      .select({
        id: characterRelationTransaction.id,
        characterId: characterRelationTransaction.characterId,
        targetCharacterId: characterRelationTransaction.targetCharacterId,
        relationName: characterRelationTransaction.relationName,
      })
      .from(characterRelationTransaction)
      .innerJoin(characterTransaction, eq(characterRelationTransaction.characterId, characterTransaction.id))
      .innerJoin(targetCharacterTransaction, eq(characterRelationTransaction.targetCharacterId, targetCharacterTransaction.id))
      .innerJoin(workTransaction, eq(characterRelationTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        this.buildWorkCondition(userId, workId),
        // 相関図には削除済みの関係と、人物・相手のどちらかが削除済みの関係を出さないため
        eq(characterRelationTransaction.deleteFlg, false),
        eq(characterTransaction.deleteFlg, false),
        eq(targetCharacterTransaction.deleteFlg, false)
      ))
      // 同じ2人の間の関係名を、開くたびに同じ順で並べるため。関係には sortOrder がないため、ULID の id で登録順に並べる
      .orderBy(asc(characterRelationTransaction.id));
  }

  /**
   * 作品・人物・関係で共通の作品の抽出条件（人物・関係側への所有者条件の適用漏れを防ぐため共通化する）
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 指定ユーザーの論理削除されていない書籍に属する、論理削除されていない指定作品を抽出する条件
   */
  private buildWorkCondition(userId: UserId, workId: WorkId) {
    return and(
      eq(workTransaction.id, workId.value),
      eq(workTransaction.deleteFlg, false),
      eq(bookTransaction.userId, userId.value),
      eq(bookTransaction.deleteFlg, false)
    );
  }
}
