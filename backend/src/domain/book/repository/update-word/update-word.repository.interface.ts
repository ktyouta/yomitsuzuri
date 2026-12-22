import type { UserId } from "../../../shared";
import type { WordAggregate } from "../../aggregate";
import type { WordEntity } from "../../entity";
import type { WordId, WorkId } from "../../value-object";

/**
 * 気になるワード更新リポジトリインターフェース
 */
export interface IUpdateWordRepository {
  /**
   * ユーザーの気になるワードを1件取得
   * @param userId 書籍を所有するユーザーID
   * @param wordId 気になるワードID
   * @returns 気になるワード（気になるワードが存在しない・他ユーザーの書籍の気になるワード・気になるワード、作品または書籍が論理削除済みの場合は null）
   */
  findWord(userId: UserId, wordId: WordId): Promise<WordEntity | null>;

  /**
   * 作品内の気になるワードを取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する気になるワード（削除済みを含む。気になるワードがない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は気になるワードを持たない）
   */
  findWorkWords(userId: UserId, workId: WorkId): Promise<WordAggregate>;

  /**
   * 気になるワード更新
   * @param word 更新後の気になるワード（作品内の気になるワードで更新したもの）
   */
  updateWord(word: WordEntity): Promise<void>;
}
