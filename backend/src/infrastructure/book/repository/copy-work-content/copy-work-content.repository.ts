import { and, eq } from "drizzle-orm";
import { CharacterAge, CharacterAggregate, CharacterCharacteristic, CharacterEntity, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, type ICopyWorkContentRepository, type UserId, type WorkId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, characterTransaction, workTransaction } from "../../../db";

/**
 * 登場人物作成リポジトリ実装
 */
export class CopyWorkContentRepository implements ICopyWorkContentRepository {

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

  async findSourceWork(userId: UserId, workId: WorkId): Promise<{ id: string } | null> {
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
   * 作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する登場人物（削除済みを含む。登場人物がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は登場人物を持たない）
   */
  async findWorkCharacters(userId: UserId, workId: WorkId): Promise<CharacterAggregate> {
    const characters = await this.db
      .select({
        id: characterTransaction.id,
        name: characterTransaction.name,
        age: characterTransaction.age,
        genderId: characterTransaction.genderId,
        occupation: characterTransaction.occupation,
        characteristic: characterTransaction.characteristic,
        memo: characterTransaction.memo,
        deleteFlg: characterTransaction.deleteFlg,
      })
      .from(characterTransaction)
      // 所有者の確認を呼び出し順に頼らないため、作品・書籍側の条件でも絞り込む
      .innerJoin(workTransaction, eq(characterTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(characterTransaction.workId, workId.value),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return CharacterAggregate.reconstruct({
      workId,
      characters: characters.map((character) => CharacterEntity.reconstruct({
        id: CharacterId.of(character.id),
        workId,
        name: CharacterName.of(character.name),
        age: CharacterAge.of(character.age),
        genderId: GenderId.of(character.genderId),
        occupation: CharacterOccupation.of(character.occupation),
        characteristic: CharacterCharacteristic.of(character.characteristic),
        memo: CharacterMemo.of(character.memo),
        deleteFlg: character.deleteFlg,
      })),
    });
  }

  /**
   * コピー元の作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない登場人物（登場人物がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  async findSourceWorkCharacters(userId: UserId, workId: WorkId): Promise<CharacterEntity[]> {
    const characters = await this.db
      .select({
        id: characterTransaction.id,
        name: characterTransaction.name,
        age: characterTransaction.age,
        genderId: characterTransaction.genderId,
        occupation: characterTransaction.occupation,
        characteristic: characterTransaction.characteristic,
        memo: characterTransaction.memo,
        deleteFlg: characterTransaction.deleteFlg,
      })
      .from(characterTransaction)
      // 所有者の確認を呼び出し順に頼らないため、作品・書籍側の条件でも絞り込む
      .innerJoin(workTransaction, eq(characterTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(characterTransaction.workId, workId.value),
        // 削除済みの登場人物はコピーしない
        eq(characterTransaction.deleteFlg, false),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return characters.map((character) => CharacterEntity.reconstruct({
      id: CharacterId.of(character.id),
      workId,
      name: CharacterName.of(character.name),
      age: CharacterAge.of(character.age),
      genderId: GenderId.of(character.genderId),
      occupation: CharacterOccupation.of(character.occupation),
      characteristic: CharacterCharacteristic.of(character.characteristic),
      memo: CharacterMemo.of(character.memo),
      deleteFlg: character.deleteFlg,
    }));
  }

  /**
   * 登場人物作成
   * @param character 作成する登場人物（作品内の登場人物に追加したもの）
   */
  async copyWorkContent(): Promise<void> {

  }
}
