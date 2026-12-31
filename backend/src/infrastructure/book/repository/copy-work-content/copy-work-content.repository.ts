import { and, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { CharacterAge, CharacterAggregate, CharacterCharacteristic, CharacterEntity, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, CharacterRelationAggregate, CharacterRelationEntity, CharacterRelationId, CharacterRelationName, EventContent, EventEntity, EventId, EventOccurredTiming, EventSortOrder, EventTimelineAggregate, GenderId, WordAggregate, WordEntity, WordId, WordMemo, WordPage, WordText, WorkId, type CopyContentParamType, type ICopyWorkContentRepository, type UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, characterRelationTransaction, characterTransaction, eventTransaction, wordTransaction, workTransaction } from "../../../db";

// 関係の相手側の登場人物として、同じテーブルをもう一度 JOIN するための別名
const targetCharacterTransaction = alias(characterTransaction, "target_character_transaction");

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
        iconId: characterTransaction.iconId,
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
        iconId: characterTransaction.iconId,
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
      iconId: CharacterIconId.of(character.iconId),
      age: CharacterAge.of(character.age),
      genderId: GenderId.of(character.genderId),
      occupation: CharacterOccupation.of(character.occupation),
      characteristic: CharacterCharacteristic.of(character.characteristic),
      memo: CharacterMemo.of(character.memo),
      deleteFlg: character.deleteFlg,
    }));
  }

  /**
   * 作品内の人物関係を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する人物関係（削除済みを含む。人物関係がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は人物関係を持たない）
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
   * コピー元の作品内の人物関係を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない人物関係（人物または相手が削除済みのものは含まない。人物関係がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  async findSourceWorkCharacterRelations(userId: UserId, workId: WorkId): Promise<CharacterRelationEntity[]> {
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
        // 削除済みの人物関係はコピーしない
        eq(characterRelationTransaction.deleteFlg, false),
        // コピー元の登場人物は削除済みを除いて取得するため、削除済みの登場人物が関わる人物関係も除く
        eq(characterTransaction.deleteFlg, false),
        eq(targetCharacterTransaction.deleteFlg, false),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return characterRelations.map((characterRelation) => CharacterRelationEntity.reconstruct({
      id: CharacterRelationId.of(characterRelation.id),
      workId,
      characterId: CharacterId.of(characterRelation.characterId),
      targetCharacterId: CharacterId.of(characterRelation.targetCharacterId),
      relationName: CharacterRelationName.of(characterRelation.relationName),
      deleteFlg: characterRelation.deleteFlg,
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
   * 作品の内容コピーで追加・変更した内容をまとめて保存する（一部だけが保存されることはない）
   * 追加した登場人物・人物関係・気になるワード・出来事を登録し、出来事を追加した場合は、コピー先にもともとある出来事の時系列順も更新する（更新日時は変えない）。
   * @param params 保存する内容（コピーしていない種類は指定しない。保存するものがなければ何もしない）
   */
  async copyWorkContent(params: CopyContentParamType): Promise<void> {
    const { characterCopied = [], characterRelationCopied = [], eventCopied = [], eventShifted = [], wordCopied = [] } = params;
    const now = new Date().toISOString();

    // 1件ずつの文にするのは、D1 の1文あたりのパラメータ数の上限を件数に関係なく超えないようにするため
    const [first, ...rest] = [
      // 人物関係が登場人物を参照するため、登場人物を先に登録する
      ...characterCopied.map((e) => {
        const snapshot = e.toSnapshot();

        return this.db.insert(characterTransaction).values({
          id: snapshot.id,
          workId: snapshot.workId,
          name: snapshot.name,
          iconId: snapshot.iconId,
          age: snapshot.age,
          genderId: snapshot.genderId,
          occupation: snapshot.occupation,
          characteristic: snapshot.characteristic,
          memo: snapshot.memo,
          deleteFlg: snapshot.deleteFlg,
          createdAt: now,
          updatedAt: now,
        });
      }),
      ...characterRelationCopied.map((e) => {
        const snapshot = e.toSnapshot();

        return this.db.insert(characterRelationTransaction).values({
          id: snapshot.id,
          workId: snapshot.workId,
          characterId: snapshot.characterId,
          targetCharacterId: snapshot.targetCharacterId,
          relationName: snapshot.relationName,
          deleteFlg: snapshot.deleteFlg,
          createdAt: now,
          updatedAt: now,
        });
      }),
      ...wordCopied.map((e) => {
        const snapshot = e.toSnapshot();

        return this.db.insert(wordTransaction).values({
          id: snapshot.id,
          workId: snapshot.workId,
          text: snapshot.text,
          memo: snapshot.memo,
          page: snapshot.page,
          deleteFlg: snapshot.deleteFlg,
          createdAt: now,
          updatedAt: now,
        });
      }),
      ...eventShifted.map((e) => {
        const snapshot = e.toSnapshot();

        return this.db
          .update(eventTransaction)
          // 更新日時は、出来事の内容を変えた日として出来事詳細に出すため、時系列順の変更では書き換えない
          .set({
            sortOrder: snapshot.sortOrder,
          })
          .where(and(
            eq(eventTransaction.id, snapshot.id),
            eq(eventTransaction.workId, snapshot.workId),
            eq(eventTransaction.deleteFlg, false),
          ));
      }),
      ...eventCopied.map((e) => {
        const snapshot = e.toSnapshot();

        return this.db.insert(eventTransaction).values({
          id: snapshot.id,
          workId: snapshot.workId,
          occurredTiming: snapshot.occurredTiming,
          content: snapshot.content,
          sortOrder: snapshot.sortOrder,
          deleteFlg: snapshot.deleteFlg,
          createdAt: now,
          updatedAt: now,
        });
      }),
    ];

    // db.batch は空の配列を受け付けないため、保存するものがない場合は何もしない
    if (!first) {
      return;
    }

    // 一部の種類だけが保存されることや、出来事の時系列順が重複することを防ぐため、batch で1トランザクションにする
    await this.db.batch([first, ...rest]);
  }
}
