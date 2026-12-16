import { and, eq } from "drizzle-orm";
import type { EventDetail, EventId, IGetEventRepository, UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, eventTransaction, workTransaction } from "../../../db";

/**
 * 出来事詳細取得リポジトリ実装
 */
export class GetEventRepository implements IGetEventRepository {
  constructor(private readonly db: Database) { }

  /**
   * 出来事を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param eventId 出来事ID
   * @returns 論理削除済みを含む出来事（出来事が存在しない・他ユーザーの書籍の出来事・作品または書籍が論理削除済みの場合は null）
   */
  async findEvent(userId: UserId, eventId: EventId): Promise<EventDetail | null> {
    const [event] = await this.db
      .select({
        id: eventTransaction.id,
        workId: eventTransaction.workId,
        workTitle: workTransaction.title,
        occurredTiming: eventTransaction.occurredTiming,
        content: eventTransaction.content,
        updatedAt: eventTransaction.updatedAt,
        deleteFlg: eventTransaction.deleteFlg,
      })
      .from(eventTransaction)
      .innerJoin(workTransaction, eq(eventTransaction.workId, workTransaction.id))
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(and(
        eq(eventTransaction.id, eventId.value),
        eq(workTransaction.deleteFlg, false),
        eq(bookTransaction.userId, userId.value),
        eq(bookTransaction.deleteFlg, false)
      ));

    return event ?? null;
  }
}
