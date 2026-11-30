import { and, asc, eq } from "drizzle-orm";
import type { AuthorItem, BookId, BookItem, BookTagItem, IGetBookRepository, UserId, WorkItem } from "../../../../domain";
import type { Database } from "../../../db";
import { authorTransaction, bookTagTransaction, bookTransaction, iconMaster, readingStatusMaster, tagMaster, workTransaction } from "../../../db";

/**
 * 書籍詳細取得リポジトリ実装
 */
export class GetBookRepository implements IGetBookRepository {
  constructor(private readonly db: Database) { }

  /**
   * ユーザーの書籍を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns 書籍情報（存在しない・他ユーザーの書籍・論理削除済みの場合は null）
   */
  async findBook(userId: UserId, bookId: BookId): Promise<BookItem | null> {
    const [book] = await this.db
      .select({
        id: bookTransaction.id,
        title: bookTransaction.title,
        publishedDate: bookTransaction.publishedDate,
        readingStatusId: bookTransaction.readingStatusId,
        readingStatusLabel: readingStatusMaster.label,
        currentPage: bookTransaction.currentPage,
        memo: bookTransaction.memo,
        iconId: bookTransaction.iconId,
        icon: iconMaster.emoji,
        updatedAt: bookTransaction.updatedAt,
      })
      .from(bookTransaction)
      // 論理削除されたマスタの表示名を使わせないため、結合条件で除外して null として返す
      .leftJoin(
        readingStatusMaster,
        and(
          eq(bookTransaction.readingStatusId, readingStatusMaster.id),
          eq(readingStatusMaster.deleteFlg, false)
        )
      )
      // 論理削除されたアイコンは null として返し、表示側でデフォルトアイコンに差し替える
      .leftJoin(
        iconMaster,
        and(
          eq(bookTransaction.iconId, iconMaster.id),
          eq(iconMaster.deleteFlg, false)
        )
      )
      .where(this.buildBookCondition(userId, bookId));

    return book ?? null;
  }

  /**
   * 書籍に収録された作品一覧を取得（削除されていない作品を先に、削除済みを末尾に並べ、それぞれ表示順の昇順・同じ表示順内は ID の昇順。削除済みのうち表示順が NULL のものは表示順を持つものの前に並ぶ）
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns 論理削除済みを含む作品一覧（書籍が取得対象外の場合は空配列）
   */
  async findWork(userId: UserId, bookId: BookId): Promise<WorkItem[]> {
    return this.db
      .select({
        id: workTransaction.id,
        title: workTransaction.title,
        sort: workTransaction.sortOrder,
        memo: workTransaction.memo,
        iconId: workTransaction.iconId,
        icon: iconMaster.emoji,
        deleteFlg: workTransaction.deleteFlg,
      })
      .from(workTransaction)
      // 他ユーザー・論理削除済みの書籍の作品を返さないため、書籍側の条件で絞り込む
      .innerJoin(bookTransaction, eq(workTransaction.bookId, bookTransaction.id))
      // 論理削除されたアイコンは null として返し、表示側でデフォルトアイコンに差し替える
      .leftJoin(
        iconMaster,
        and(
          eq(workTransaction.iconId, iconMaster.id),
          eq(iconMaster.deleteFlg, false)
        )
      )
      // 削除済みの作品も画面で削除済みとして表示するため、作品の削除フラグでは絞り込まない
      .where(this.buildBookCondition(userId, bookId))
      // 削除済みを末尾にするため削除フラグを第1キーにする（docs/delete-restore/plan.md の U12）
      // 削除済み同士は表示順が NULL で並ぶことがあり、表示順には一意制約もないため、順序を固定するよう id を最後のキーにする
      .orderBy(asc(workTransaction.deleteFlg), asc(workTransaction.sortOrder), asc(workTransaction.id));
  }

  /**
   * 書籍の著者一覧を取得（表示順の昇順・同じ表示順内は ID の昇順）
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns 著者一覧（書籍が取得対象外の場合は空配列）
   */
  async findAuthor(userId: UserId, bookId: BookId): Promise<AuthorItem[]> {
    return this.db
      .select({
        name: authorTransaction.name,
      })
      .from(authorTransaction)
      // 他ユーザー・論理削除済みの書籍の著者を返さないため、書籍側の条件で絞り込む
      .innerJoin(bookTransaction, eq(authorTransaction.bookId, bookTransaction.id))
      .where(this.buildBookCondition(userId, bookId))
      .orderBy(asc(authorTransaction.sortOrder), asc(authorTransaction.id));
  }

  /**
   * 書籍のタグ一覧を取得（表示順の昇順・同じ表示順内は書籍とタグの紐づけの ID の昇順）
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns タグの ID・名前・表示順の一覧（書籍が取得対象外の場合は空配列）
   */
  async findBookTag(userId: UserId, bookId: BookId): Promise<BookTagItem[]> {
    return this.db
      .select({
        id: bookTagTransaction.tagId,
        name: tagMaster.name,
        sort: bookTagTransaction.sortOrder,
      })
      .from(bookTagTransaction)
      // 他ユーザー・論理削除済みの書籍のタグを返さないため、書籍側の条件で絞り込む
      .innerJoin(bookTransaction, eq(bookTagTransaction.bookId, bookTransaction.id))
      .innerJoin(tagMaster, eq(bookTagTransaction.tagId, tagMaster.id))
      .where(this.buildBookCondition(userId, bookId))
      .orderBy(asc(bookTagTransaction.sortOrder), asc(bookTagTransaction.id));
  }

  /**
   * 書籍と作品で共通の書籍の抽出条件（作品側への所有者条件の適用漏れを防ぐため共通化する）
   * @param userId 書籍を所有するユーザーID
   * @param bookId 書籍ID
   * @returns 指定ユーザーの論理削除されていない指定書籍を抽出する条件
   */
  private buildBookCondition(userId: UserId, bookId: BookId) {
    return and(
      eq(bookTransaction.id, bookId.value),
      eq(bookTransaction.userId, userId.value),
      eq(bookTransaction.deleteFlg, false)
    );
  }
}
