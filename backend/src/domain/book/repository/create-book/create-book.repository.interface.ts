import type { UserId } from "../../../shared";
import type { BookAggregate, TagAggregate } from "../../aggregate";
import type { TagEntity } from "../../entity";

/**
 * 書籍作成リポジトリインターフェース
 */
export interface ICreateBookRepository {
  /**
   * ユーザーのタグの一覧を取得する
   * @param userId タグを所有するユーザーID
   * @returns ユーザーのタグをすべて保持するタグの集約（タグがなければ空）
   */
  findTag(userId: UserId): Promise<TagAggregate>;

  /**
   * 書籍作成
   * 書籍と、書籍に収録された作品・著者・書籍タグ、新規に作成したタグをまとめて保存する。
   * @param book 作成する書籍集約
   * @param tags 新規に作成したタグ
   */
  createBook(book: BookAggregate, tags: TagEntity[]): Promise<void>;
}
