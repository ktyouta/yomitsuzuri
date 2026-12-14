import { and, eq } from "drizzle-orm";
import type { IGetWordRepository, UserId, WordDetail, WordId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, wordTransaction, workTransaction } from "../../../db";

/**
 * 気になるワード詳細取得リポジトリ実装
 */
export class GetWordRepository implements IGetWordRepository {
  constructor(private readonly db: Database) { }

  /**
   * ユーザーの気になるワードを1件取得
   * @param userId 書籍を所有するユーザーID
   * @param wordId 気になるワードID
   * @returns 論理削除済みを含む気になるワード（気になるワードが存在しない・他ユーザーの書籍の気になるワード・作品または書籍が論理削除済みの場合は null）
   */
  async findWord(userId: UserId, wordId: WordId): Promise<WordDetail | null> {
    const [word] = await this.db
      .select({
        id: wordTransaction.id,
        workId: wordTransaction.workId,
        workTitle: workTransaction.title,
        text: wordTransaction.text,
        memo: wordTransaction.memo,
        page: wordTransaction.page,
        updatedAt: wordTransaction.updatedAt,
        deleteFlg: wordTransaction.deleteFlg,
      })
      .from(wordTransaction)
      // 他ユーザー・論理削除済みの作品や書籍の気になるワードを返さないため、作品・書籍側の条件で絞り込む
      .innerJoin(workTransaction, eq(wordTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      // 削除済みの気になるワードも詳細画面で削除済みとして表示するため、気になるワードの削除フラグでは絞り込まない
      .where(and(
        eq(wordTransaction.id, wordId.value),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false),
      ));

    return word ?? null;
  }
}
