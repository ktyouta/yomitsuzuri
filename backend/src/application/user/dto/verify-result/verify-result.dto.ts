import type { AccessToken, UserProfile } from "../../../../domain";

export type VerifyResultType = {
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
 * 認証チェック結果 DTO
 */
export class VerifyResultDto {
  private readonly _value: VerifyResultType;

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

  get value(): VerifyResultType {
    return this._value;
  }
}
