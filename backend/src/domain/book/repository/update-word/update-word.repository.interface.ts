import type { UserId } from "../../../shared";
import type { WordAggregate } from "../../aggregate";
import type { WordEntity } from "../../entity";
import type { WordId } from "../../value-object";

/**
 * 気になるワード更新リポジトリインターフェース
 */
export interface IUpdateWordRepository {
  /**
   * 気になるワードが属する作品の、作品内の気になるワードを取得
   * @param userId 書籍を所有するユーザーID
   * @param wordId 気になるワードID
   * @returns 気になるワードが属する作品の、論理削除済みを含む気になるワード（指定した気になるワードが存在しない・他ユーザーの書籍の気になるワード・気になるワード、作品または書籍が論理削除済みの場合は null）
   */
  findWorkWords(userId: UserId, wordId: WordId): Promise<WordAggregate | null>;

  /**
   * 気になるワード更新
   * @param word 更新後の気になるワード（作品内の気になるワードで更新したもの）
   */
  updateWord(word: WordEntity): Promise<void>;
}
