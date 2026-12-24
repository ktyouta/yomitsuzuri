import { and, eq } from "drizzle-orm";
import { CharacterAge, CharacterAggregate, CharacterCharacteristic, CharacterEntity, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, EventContent, EventEntity, EventId, EventOccurredTiming, EventSortOrder, EventTimelineAggregate, GenderId, WordAggregate, WordEntity, WordId, WordMemo, WordPage, WordText, type ICopyWorkContentRepository, type UserId, type WorkId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, characterTransaction, eventTransaction, wordTransaction, workTransaction } from "../../../db";

/**
 * 作品の内容コピーリポジトリ実装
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

  /**
   * コピー元の作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品の ID（作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は null）
   */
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
   * 作品内の気になるワードを取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する気になるワード（削除済みを含む。気になるワードがない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は気になるワードを持たない）
   */
  async findWorkWords(userId: UserId, workId: WorkId): Promise<WordAggregate> {
    const words = await this.db
      .select({
        id: wordTransaction.id,
        text: wordTransaction.text,
        memo: wordTransaction.memo,
        page: wordTransaction.page,
        deleteFlg: wordTransaction.deleteFlg,
      })
      .from(wordTransaction)
      // 所有者の確認を呼び出し順に頼らないため、作品・書籍側の条件でも絞り込む
      .innerJoin(workTransaction, eq(wordTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(wordTransaction.workId, workId.value),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return WordAggregate.reconstruct({
      workId,
      words: words.map((word) => WordEntity.reconstruct({
        id: WordId.of(word.id),
        workId,
        text: WordText.of(word.text),
        memo: WordMemo.of(word.memo),
        page: WordPage.of(word.page),
        deleteFlg: word.deleteFlg,
      })),
    });
  }

  /**
   * コピー元の作品内の気になるワードを取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない気になるワード（気になるワードがない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  async findSourceWorkWords(userId: UserId, workId: WorkId): Promise<WordEntity[]> {
    const words = await this.db
      .select({
        id: wordTransaction.id,
        text: wordTransaction.text,
        memo: wordTransaction.memo,
        page: wordTransaction.page,
        deleteFlg: wordTransaction.deleteFlg,
      })
      .from(wordTransaction)
      // 所有者の確認を呼び出し順に頼らないため、作品・書籍側の条件でも絞り込む
      .innerJoin(workTransaction, eq(wordTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(wordTransaction.workId, workId.value),
        // 削除済みの気になるワードはコピーしない
        eq(wordTransaction.deleteFlg, false),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return words.map((word) => WordEntity.reconstruct({
      id: WordId.of(word.id),
      workId,
      text: WordText.of(word.text),
      memo: WordMemo.of(word.memo),
      page: WordPage.of(word.page),
      deleteFlg: word.deleteFlg,
    }));
  }

  /**
   * 作品内の出来事を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する出来事（削除済みを含む。出来事がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は出来事を持たない）
   */
  async findWorkEvents(userId: UserId, workId: WorkId): Promise<EventTimelineAggregate> {
    const events = await this.db
      .select({
        id: eventTransaction.id,
        occurredTiming: eventTransaction.occurredTiming,
        content: eventTransaction.content,
        sortOrder: eventTransaction.sortOrder,
        deleteFlg: eventTransaction.deleteFlg,
      })
      .from(eventTransaction)
      // 所有者の確認を呼び出し順に頼らないため、作品・書籍側の条件でも絞り込む
      .innerJoin(workTransaction, eq(eventTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(eventTransaction.workId, workId.value),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return EventTimelineAggregate.reconstruct({
      workId,
      events: events.map((event) => EventEntity.reconstruct({
        id: EventId.of(event.id),
        workId,
        occurredTiming: EventOccurredTiming.of(event.occurredTiming),
        content: EventContent.of(event.content),
        sortOrder: EventSortOrder.of(event.sortOrder),
        deleteFlg: event.deleteFlg,
      })),
    });
  }

  /**
   * コピー元の作品内の出来事を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない出来事（出来事がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  async findSourceWorkEvents(userId: UserId, workId: WorkId): Promise<EventEntity[]> {
    const events = await this.db
      .select({
        id: eventTransaction.id,
        occurredTiming: eventTransaction.occurredTiming,
        content: eventTransaction.content,
        sortOrder: eventTransaction.sortOrder,
        deleteFlg: eventTransaction.deleteFlg,
      })
      .from(eventTransaction)
      // 所有者の確認を呼び出し順に頼らないため、作品・書籍側の条件でも絞り込む
      .innerJoin(workTransaction, eq(eventTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(eventTransaction.workId, workId.value),
        // 削除済みの出来事はコピーしない
        eq(eventTransaction.deleteFlg, false),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return events.map((event) => EventEntity.reconstruct({
      id: EventId.of(event.id),
      workId,
      occurredTiming: EventOccurredTiming.of(event.occurredTiming),
      content: EventContent.of(event.content),
      sortOrder: EventSortOrder.of(event.sortOrder),
      deleteFlg: event.deleteFlg,
    }));
  }

  /**
   * 登場人物作成
   * @param character 作成する登場人物（作品内の登場人物に追加したもの）
   */
  async copyWorkContent(): Promise<void> {

  }
}
