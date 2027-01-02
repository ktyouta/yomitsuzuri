import type { AccessToken, UserProfile } from "../../../../domain";

export type RefreshResultType = {
  accessToken: string;
  user: {
    id: string;
    name: string;
    birthday: string;
    darkMode: boolean;
    themeColor: string;
  };
};

/**
 * トークンリフレッシュ結果 DTO
 */
export class RefreshResultDto {
  private readonly _value: RefreshResultType;

  /**
   * @param accessToken 発行したアクセストークン
   * @param userInfo 認証済みユーザーのプロフィール
   */
  constructor(accessToken: AccessToken, userInfo: UserProfile) {
    this._value = {
      accessToken: accessToken.token,
      user: {
        id: userInfo.id,
        name: userInfo.name,
        birthday: userInfo.birthday,
        darkMode: userInfo.darkMode,
        themeColor: userInfo.themeColor,
      },
    };
  }

  get value(): RefreshResultType {
    return this._value;
  }
}
