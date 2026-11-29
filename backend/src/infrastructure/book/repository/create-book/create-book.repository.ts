import { eq } from "drizzle-orm";
import { TagAggregate, TagEntity, TagId, TagName, type BookAggregate, type ICreateBookRepository, type UserId } from "../../../../domain";
import type { Database } from "../../../db";
import { authorTransaction, bookTagTransaction, bookTransaction, tagMaster, workTransaction } from "../../../db";

/**
 * 書籍作成リポジトリ実装
 */
export class CreateBookRepository implements ICreateBookRepository {

  constructor(private readonly db: Database) { }

  /**
   * ユーザーのタグの一覧を取得する
   * @param userId タグを所有するユーザーID
   * @returns ユーザーのタグをすべて保持するタグの集約（タグがなければ空）
   */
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
   * 書籍と、書籍に収録された作品・著者・書籍タグ、新規に作成したタグをまとめて保存する（作成日時・更新日時は集約の更新日時にする）。
   * @param book 作成する書籍集約
   * @param tags 新規に作成したタグ（書籍タグが参照するため、書籍タグより先に保存する）
   */
  async createBook(book: BookAggregate, tags: TagEntity[]): Promise<void> {
    const snapshot = book.toSnapshot();
    const tagsSnapshot = tags.map((tag) => tag.toSnapshot());

    // 書籍だけが保存されて作品が0件になることや、書籍タグの参照先のタグがないことを防ぐため、batch で1トランザクションにする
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
      ...tagsSnapshot.map((e) =>
        this.db.insert(tagMaster).values({
          id: e.id,
          name: e.name,
          userId: snapshot.userId,
          deleteFlg: false,
          createdAt: snapshot.updatedAt,
          updatedAt: snapshot.updatedAt,
        }),
      ),
      ...snapshot.tags.map((e) =>
        this.db.insert(bookTagTransaction).values({
          id: e.id,
          bookId: snapshot.id,
          tagId: e.tagId,
          userId: snapshot.userId,
          sortOrder: e.sortOrder,
          deleteFlg: snapshot.deleteFlg,
          createdAt: snapshot.updatedAt,
          updatedAt: snapshot.updatedAt,
        }),
      ),
    ]);
  }
}
