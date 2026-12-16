import type { UserId } from "../../../shared";
import type { EventId } from "../../value-object";

/**
 * 出来事詳細の出来事1件分
 */
export type EventDetail = {
  id: string;
  // 出来事の詳細画面の URL に作品 ID が入らないため、作品へ戻る先を作るのに使う
  workId: string;
  // 出来事が属する作品の作品名（出来事詳細から作品へ戻るときの表示に使う）
  workTitle: string;
  occurredTiming: string | null;
  content: string;
  // 並び替え・削除・復元でも書き換わるため、内容の更新日時とは限らない
  updatedAt: string;
  deleteFlg: boolean;
};

/**
 * 出来事詳細取得リポジトリインターフェース
 */
export interface IGetEventRepository {
  /**
   * 出来事を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param eventId 出来事ID
   * @returns 論理削除済みを含む出来事（出来事が存在しない・他ユーザーの書籍の出来事・作品または書籍が論理削除済みの場合は null）
   */
  findEvent(userId: UserId, eventId: EventId): Promise<EventDetail | null>;
}
