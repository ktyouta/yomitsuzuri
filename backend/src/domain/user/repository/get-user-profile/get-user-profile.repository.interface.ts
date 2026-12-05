import type { UserId } from "../../../shared";

/**
 * ユーザープロフィール（認証結果等で使う軽量な参照専用データ）
 */
export type UserProfile = {
  id: string;
  name: string;
  birthday: string;
  darkMode: boolean;
  themeColor: string;
};

/**
 * ユーザープロフィール取得リポジトリインターフェース
 */
export interface IGetUserProfileRepository {
  /**
   * ユーザーIDでプロフィールを取得
   */
  findUserProfile(userId: UserId): Promise<UserProfile | undefined>;
}
