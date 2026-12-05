import { err, ok, type Result } from "neverthrow";

/**
 * テーマカラーの生成失敗
 */
export type UserThemeColorError = { type: "USER_THEME_COLOR_INVALID" };

/**
 * テーマカラー（ライト / ダークの設定は含まない）
 */
export class UserThemeColor {

  /**
   * 新規登録時のテーマカラー（藍）
   */
  static readonly INITIAL = "indigo";
  /**
   * 選択できるテーマカラー（藍・深緑・青碧・えんじ・葡萄・金茶）
   */
  static readonly COLOR_LIST: readonly string[] = [
    UserThemeColor.INITIAL,
    "green",
    "teal",
    "wine",
    "plum",
    "gold",
  ];
  private readonly _value: string;

  /**
   * @param themeColor COLOR_LIST に含まれるテーマカラー
   */
  private constructor(themeColor: string) {
    this._value = themeColor;
  }

  get value(): string {
    return this._value;
  }

  /**
   * 外部からの入力値から生成する
   * @param themeColor テーマカラー
   * @returns 成功時はテーマカラー、選択できる色でない場合はその内容を持つ Result
   */
  static create(themeColor: string): Result<UserThemeColor, UserThemeColorError> {
    if (!UserThemeColor.COLOR_LIST.includes(themeColor)) {
      return err({ type: "USER_THEME_COLOR_INVALID" });
    }

    return ok(new UserThemeColor(themeColor));
  }

  /**
   * 永続化済みの値など、制約を満たすことが保証された値から生成する
   * @param themeColor テーマカラー
   * @returns テーマカラー
   * @throws 制約を満たさない場合（呼び出し側の不具合）
   */
  static of(themeColor: string): UserThemeColor {
    return UserThemeColor.create(themeColor).match(
      (userThemeColor) => userThemeColor,
      (error) => { throw new Error(`テーマカラーが不正です。type:${error.type} themeColor:${themeColor}`); },
    );
  }

  /**
   * 新規登録時のテーマカラーを生成
   * @returns 初期値（藍）のテーマカラー
   */
  static initial(): UserThemeColor {
    return UserThemeColor.of(UserThemeColor.INITIAL);
  }
}
