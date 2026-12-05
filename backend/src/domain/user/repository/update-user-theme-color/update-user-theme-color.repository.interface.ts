import type { UserId } from "../../../shared";
import type { UserAggregate } from "../../aggregate";

/**
 * ユーザーテーマカラー更新リポジトリインターフェース
 */
export interface IUpdateUserThemeColorRepository {
  /**
   * ユーザーIDでユーザーを取得
   * @param userId 取得対象のユーザーID
   * @returns ユーザーとログイン情報がともに削除されていないユーザー（存在しない場合は null）
   */
  findUser(userId: UserId): Promise<UserAggregate | null>;

  /**
   * テーマカラーを保存する
   * @param user テーマカラーを変更したユーザー
   * @returns 更新できた場合は true（削除済み・存在しない場合は false）
   */
  updateThemeColor(user: UserAggregate): Promise<boolean>;
}
