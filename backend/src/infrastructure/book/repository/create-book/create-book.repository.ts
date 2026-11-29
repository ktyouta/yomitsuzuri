import { eq } from "drizzle-orm";
import { TagAggregate, TagEntity, TagId, TagName, type BookAggregate, type ICreateBookRepository, type UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { authorTransaction, bookTransaction, tagMaster, workTransaction } from "../../../db";

/**
 * 書籍作成リポジトリ実装
 */
export class CreateBookRepository implements ICreateBookRepository {

  constructor(private readonly db: Database) { }

  async findTag(userId: UserId): Promise<TagAggregate> {
    const tagResult = await this.db
      .select({
        id: tagMaster.id,
        name: tagMaster.name,
      })
      .from(tagMaster)
      .where(eq(tagMaster.userId, userId.value));

    return TagAggregate.reconstruct(tagResult.map((tag) => {
      return TagEntity.reconstruct({
        id: TagId.of(tag.id),
        name: TagName.of(tag.name)
      });
    }));
  }

  /**
   * 書籍作成
   * 書籍と、書籍に収録された作品をまとめて保存する（作成日時・更新日時は集約の更新日時にする）。
   * @param book 作成する書籍集約
   */
  async createBook(book: BookAggregate): Promise<void> {
    const snapshot = book.toSnapshot();

    // 書籍だけが保存されて作品が0件になることを防ぐため、batch で1トランザクションにする
    await this.db.batch([
      this.db.insert(bookTransaction).values({
        id: snapshot.id,
        userId: snapshot.userId,
        title: snapshot.title,
        publishedDate: snapshot.publishedDate,
        readingStatusId: snapshot.readingStatusId,
        currentPage: snapshot.currentPage,
        memo: snapshot.memo,
        iconId: snapshot.iconId,
        deleteFlg: snapshot.deleteFlg,
        createdAt: snapshot.updatedAt,
        updatedAt: snapshot.updatedAt,
      }),
      ...snapshot.works.map((e) =>
        this.db.insert(workTransaction).values({
          id: e.id,
          bookId: snapshot.id,
          title: e.title,
          sortOrder: e.sort,
          memo: e.memo,
          iconId: e.iconId,
          deleteFlg: e.deleteFlg,
          createdAt: e.updatedAt,
          updatedAt: e.updatedAt,
        })
      ),
      ...snapshot.authors.map((e) =>
        this.db.insert(authorTransaction).values({
          id: e.id,
          bookId: snapshot.id,
          name: e.name,
          sortOrder: e.sortOrder,
          deleteFlg: e.deleteFlg,
          createdAt: snapshot.updatedAt,
          updatedAt: snapshot.updatedAt,
        })
      ),
    ]);
  }
}
