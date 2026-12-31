import { and, eq, inArray } from "drizzle-orm";
import { CharacterAge, CharacterAggregate, CharacterCharacteristic, CharacterEntity, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, WorkId, type IUpdateCharacterRepository, type UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, characterTransaction, workTransaction } from "../../../db";

/**
 * 登場人物更新リポジトリ実装
 */
export class UpdateCharacterRepository implements IUpdateCharacterRepository {

  constructor(private readonly db: Database) { }

  /**
   * 登場人物が属する作品の、作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param characterId 登場人物ID
   * @returns 登場人物が属する作品の、論理削除済みを含む登場人物（指定した登場人物が存在しない・他ユーザーの書籍の登場人物・登場人物、作品または書籍が論理削除済みの場合は null）
   */
  async findWorkCharacters(userId: UserId, characterId: CharacterId): Promise<CharacterAggregate | null> {
    const targetWork = this.db
      .select({ workId: characterTransaction.workId })
      .from(characterTransaction)
      .where(and(
        eq(characterTransaction.id, characterId.value),
        // 論理削除された登場人物は更新の対象にしない
        eq(characterTransaction.deleteFlg, false),
      ));

    const characters = await this.db
      .select({
        id: characterTransaction.id,
        workId: characterTransaction.workId,
        name: characterTransaction.name,
        iconId: characterTransaction.iconId,
        age: characterTransaction.age,
        genderId: characterTransaction.genderId,
        occupation: characterTransaction.occupation,
        characteristic: characterTransaction.characteristic,
        memo: characterTransaction.memo,
        deleteFlg: characterTransaction.deleteFlg,
      })
      .from(characterTransaction)
      // 他ユーザー・論理削除済みの作品や書籍の登場人物を返さないため、作品・書籍側の条件で絞り込む
      .innerJoin(workTransaction, eq(characterTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        inArray(characterTransaction.workId, targetWork),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    // 対象の登場人物は、取得できる場合は必ず結果に含まれるため、含まれなければ取得できない登場人物として扱う
    const target = characters.find((character) => character.id === characterId.value);
    if (!target) {
      return null;
    }

    return CharacterAggregate.reconstruct({
      workId: WorkId.of(target.workId),
      characters: characters.map((character) => CharacterEntity.reconstruct({
        id: CharacterId.of(character.id),
        workId: WorkId.of(character.workId),
        name: CharacterName.of(character.name),
        iconId: CharacterIconId.of(character.iconId),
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
   * 登場人物更新
   * @param character 更新後の登場人物（作品内の登場人物で更新したもの）
   */
  async updateCharacter(character: CharacterEntity): Promise<void> {
    const now = new Date().toISOString();
    const snapshot = character.toSnapshot();

    await this.db.update(characterTransaction)
      .set({
        name: snapshot.name,
        iconId: snapshot.iconId,
        age: snapshot.age,
        genderId: snapshot.genderId,
        occupation: snapshot.occupation,
        characteristic: snapshot.characteristic,
        memo: snapshot.memo,
        updatedAt: now,
      })
      .where(and(
        eq(characterTransaction.id, snapshot.id),
        eq(characterTransaction.deleteFlg, false),
      ));
  }
}
