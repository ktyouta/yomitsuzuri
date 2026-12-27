import { and, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { CharacterId, CharacterRelationAggregate, CharacterRelationEntity, CharacterRelationId, CharacterRelationName, WorkId, type ICreateCharacterRelationRepository, type UserId } from "../../../../domain";
import { bookTransaction, characterRelationTransaction, characterTransaction, workTransaction, type Database } from "../../../db";

// 関係の相手側の登場人物として、同じテーブルをもう一度 JOIN するための別名
const targetCharacterTransaction = alias(characterTransaction, "target_character_transaction");

/**
 * 登場人物関係作成リポジトリ実装
 */
export class CreateCharacterRelationRepository implements ICreateCharacterRelationRepository {

  constructor(private readonly db: Database) { }

  /**
   * ユーザーの作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品の ID（作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は null）
   */
  async findWork(userId: UserId, workId: WorkId): Promise<{ id: string } | null> {
    const [work] = await this.db
      .select({
        id: workTransaction.id,
      })
      .from(workTransaction)
      // 他ユーザー・論理削除済みの書籍の作品を返さないため、書籍側の条件で絞り込む
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(workTransaction.id, workId.value),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return work ?? null;
  }

  /**
   * 作品内の登場人物関係を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する登場人物関係（削除済みを含む。登場人物関係がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は登場人物関係を持たない）
   */
  async findWorkCharacterRelations(userId: UserId, workId: WorkId): Promise<CharacterRelationAggregate> {
    const characterRelations = await this.db
      .select({
        id: characterRelationTransaction.id,
        workId: characterRelationTransaction.workId,
        characterId: characterRelationTransaction.characterId,
        targetCharacterId: characterRelationTransaction.targetCharacterId,
        relationName: characterRelationTransaction.relationName,
        deleteFlg: characterRelationTransaction.deleteFlg,
      })
      .from(characterRelationTransaction)
      .innerJoin(characterTransaction, eq(characterRelationTransaction.characterId, characterTransaction.id))
      .innerJoin(targetCharacterTransaction, eq(characterRelationTransaction.targetCharacterId, targetCharacterTransaction.id))
      .innerJoin(workTransaction, eq(characterRelationTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(characterRelationTransaction.workId, workId.value),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return CharacterRelationAggregate.reconstruct({
      workId,
      relations: characterRelations.map((characterRelation) => {
        return CharacterRelationEntity.reconstruct({
          id: CharacterRelationId.of(characterRelation.id),
          workId: WorkId.of(characterRelation.workId),
          characterId: CharacterId.of(characterRelation.characterId),
          targetCharacterId: CharacterId.of(characterRelation.targetCharacterId),
          relationName: CharacterRelationName.of(characterRelation.relationName),
          deleteFlg: characterRelation.deleteFlg,
        });
      })
    });
  }

  /**
   * 登場人物関係作成
   * @param characterRelation 作成する登場人物関係
   */
  async createCharacterRelation(characterRelation: CharacterRelationEntity): Promise<void> {
    const now = new Date().toISOString();
    const snapshot = characterRelation.toSnapshot();

    await this.db.insert(characterRelationTransaction).values({
      id: snapshot.id,
      workId: snapshot.workId,
      characterId: snapshot.characterId,
      targetCharacterId: snapshot.targetCharacterId,
      relationName: snapshot.relationName,
      deleteFlg: snapshot.deleteFlg,
      createdAt: now,
      updatedAt: now,
    });
  }
}
