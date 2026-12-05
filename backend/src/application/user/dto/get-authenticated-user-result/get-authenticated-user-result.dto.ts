import type { UserProfile } from "../../../../domain";

export type GetAuthenticatedUserResultType = {
  id: string;
  name: string;
  birthday: string;
  darkMode: boolean;
  themeColor: string;
};

/**
 * 認証済みユーザー取得結果 DTO
 */
export class GetAuthenticatedUserResultDto {
  private readonly _value: GetAuthenticatedUserResultType;

  /**
   * @param userInfo 認証済みユーザーのプロフィール
   */
  constructor(userInfo: UserProfile) {
    this._value = {
      id: userInfo.id,
      name: userInfo.name,
      birthday: userInfo.birthday,
      darkMode: userInfo.darkMode,
      themeColor: userInfo.themeColor,
    };
  }

  get value(): GetAuthenticatedUserResultType {
    return this._value;
  }
}
