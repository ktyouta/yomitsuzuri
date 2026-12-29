import { and, count, desc, eq, like, ne, or } from "drizzle-orm";
import type { ContentCopySourceListQueryType, CopyWorkItem, IGetListContentCopySourceRepository, UserId, WorkId } from "../../../../domain";
import type { Database } from "../../../db";
import { bookTransaction, iconMaster, workTransaction } from "../../../db";

/**
 * コピー元の作品一覧取得リポジトリ実装
 */
export class GetListContentCopySourceRepository implements IGetListContentCopySourceRepository {
  constructor(private readonly db: Database) { }

  /**
   * コピー先の作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID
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
   * コピー元に選べる作品の一覧を取得（更新日時の降順・同じ更新日時内は ID の降順）
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID（一覧から除く）
   * @param query 検索条件（取得するページ番号を含む）
   * @param pageSize 1ページあたりの最大取得件数
   * @returns 検索条件に合う作品のうち指定ページの一覧（作品または書籍が論理削除済みのものは含まない）
   */
  async findSourceWorkList(userId: UserId, workId: WorkId, query: ContentCopySourceListQueryType, pageSize: number): Promise<CopyWorkItem[]> {
    return this.db
      .select({
        workId: workTransaction.id,
        bookTitle: bookTransaction.title,
        workTitle: workTransaction.title,
        icon: iconMaster.emoji,
      })
      .from(workTransaction)
      // 抽出条件（buildCondition）で書籍の列を使うため結合する
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      // 論理削除されたアイコンは null として返し、表示側でデフォルトアイコンに差し替える
      .leftJoin(
        iconMaster,
        and(
          eq(workTransaction.iconId, iconMaster.id),
          eq(iconMaster.deleteFlg, false)
        )
      )
      .where(this.buildCondition(userId, workId, query))
      // 更新日時が同じ作品の順序をページ間で固定するため、id を第2キーにする
      .orderBy(desc(workTransaction.updatedAt), desc(workTransaction.id))
      .limit(pageSize)
      .offset((query.page.value - 1) * pageSize);
  }

  /**
   * コピー元に選べる作品のうち検索条件に合う件数を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID（件数から除く）
   * @param query 検索条件（ページ番号は使わない）
   * @returns ページング適用前の件数（作品または書籍が論理削除済みのものは含まない）
   */
  async countSourceWork(userId: UserId, workId: WorkId, query: ContentCopySourceListQueryType): Promise<number> {
    const [{ total }] = await this.db
      .select({ total: count() })
      .from(workTransaction)
      // 抽出条件（buildCondition）で書籍の列を使うため結合する
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      .where(this.buildCondition(userId, workId, query));

    return total;
  }

  /**
   * 一覧と件数で共通の抽出条件（件数側への条件の適用漏れを防ぐため共通化する）
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID
   * @param query 検索条件
   * @returns 指定ユーザーの論理削除されていない作品（書籍も論理削除されていないもの）のうち、コピー先を除き、検索条件に合うものを抽出する条件
   */
  private buildCondition(userId: UserId, workId: WorkId, query: ContentCopySourceListQueryType) {
    return and(
      ne(workTransaction.id, workId.value),
      eq(workTransaction.deleteFlg, false),
      eq(bookTransaction.userId, userId.value),
      eq(bookTransaction.deleteFlg, false),
      ...(query.keyword ? [or(like(workTransaction.title, `%${query.keyword}%`), like(bookTransaction.title, `%${query.keyword}%`))] : []),
    );
  }
}
