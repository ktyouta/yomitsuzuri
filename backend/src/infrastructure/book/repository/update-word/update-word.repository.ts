import { and, eq, inArray } from "drizzle-orm";
import { WordAggregate, WordEntity, WordId, WordMemo, WordPage, WordText, WorkId, type IUpdateWordRepository, type UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, wordTransaction, workTransaction } from "../../../db";

/**
 * 気になるワード更新リポジトリ実装
 */
export class UpdateWordRepository implements IUpdateWordRepository {

  constructor(private readonly db: Database) { }

  /**
   * 気になるワードが属する作品の、作品内の気になるワードを取得
   * @param userId 書籍を所有するユーザーID
   * @param wordId 気になるワードID
   * @returns 気になるワードが属する作品の、論理削除済みを含む気になるワード（指定した気になるワードが存在しない・他ユーザーの書籍の気になるワード・気になるワード、作品または書籍が論理削除済みの場合は null）
   */
  async findWorkWords(userId: UserId, wordId: WordId): Promise<WordAggregate | null> {
    const targetWork = this.db
      .select({ workId: wordTransaction.workId })
      .from(wordTransaction)
      .where(and(
        eq(wordTransaction.id, wordId.value),
        // 論理削除された気になるワードは更新の対象にしない
        eq(wordTransaction.deleteFlg, false),
      ));

    const words = await this.db
      .select({
        id: wordTransaction.id,
        workId: wordTransaction.workId,
        text: wordTransaction.text,
        memo: wordTransaction.memo,
        page: wordTransaction.page,
        deleteFlg: wordTransaction.deleteFlg,
      })
      .from(wordTransaction)
      // 他ユーザー・論理削除済みの作品や書籍の気になるワードを返さないため、作品・書籍側の条件で絞り込む
      .innerJoin(workTransaction, eq(wordTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        inArray(wordTransaction.workId, targetWork),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    // 対象の気になるワードは、取得できる場合は必ず結果に含まれるため、含まれなければ取得できない気になるワードとして扱う
    const target = words.find((word) => word.id === wordId.value);
    if (!target) {
      return null;
    }

    return WordAggregate.reconstruct({
      workId: WorkId.of(target.workId),
      words: words.map((word) => WordEntity.reconstruct({
        id: WordId.of(word.id),
        workId: WorkId.of(word.workId),
        text: WordText.of(word.text),
        memo: WordMemo.of(word.memo),
        page: WordPage.of(word.page),
        deleteFlg: word.deleteFlg,
      })),
    });
  }

  /**
   * 気になるワード更新
   * @param word 更新後の気になるワード（作品内の気になるワードで更新したもの）
   */
  async updateWord(word: WordEntity): Promise<void> {
    const now = new Date().toISOString();
    const snapshot = word.toSnapshot();

    await this.db.update(wordTransaction)
      .set({
        text: snapshot.text,
        memo: snapshot.memo,
        page: snapshot.page,
        updatedAt: now,
      })
      .where(and(
        eq(wordTransaction.id, snapshot.id),
        eq(wordTransaction.deleteFlg, false),
      ));
  }
}
