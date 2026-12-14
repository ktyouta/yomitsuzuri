import type { UserId } from "../../../shared";
import type { WordId } from "../../value-object";

/**
 * 気になるワード詳細
 */
export type WordDetail = {
  id: string;
  workId: string;
  // 気になるワードが属する作品の作品名（ワード詳細から作品へ戻るときの表示に使う）
  workTitle: string;
  text: string;
  memo: string | null;
  page: number | null;
  updatedAt: string;
  deleteFlg: boolean;
};

/**
 * 気になるワード詳細取得リポジトリインターフェース
 */
export interface IGetWordRepository {
  /**
   * ユーザーの気になるワードを1件取得
   * @param userId 書籍を所有するユーザーID
   * @param wordId 気になるワードID
   * @returns 論理削除済みを含む気になるワード（気になるワードが存在しない・他ユーザーの書籍の気になるワード・作品または書籍が論理削除済みの場合は null）
   */
  findWord(userId: UserId, wordId: WordId): Promise<WordDetail | null>;
}
