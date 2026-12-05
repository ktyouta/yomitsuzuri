import type { UserThemeColor } from "../../../../domain";

export type UpdateUserThemeColorResultType = {
  themeColor: string;
};

/**
 * ユーザーテーマカラー更新結果 DTO
 */
export class UpdateUserThemeColorResultDto {
  private readonly _value: UpdateUserThemeColorResultType;

  /**
   * @param themeColor 更新後のテーマカラー
   */
  constructor(themeColor: UserThemeColor) {
    this._value = { themeColor: themeColor.value };
  }

  get value(): UpdateUserThemeColorResultType {
    return this._value;
  }
}
