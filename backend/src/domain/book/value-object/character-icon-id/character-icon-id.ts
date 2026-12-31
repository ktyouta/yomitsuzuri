import { err, ok, type Result } from "neverthrow";

/**
 * 登場人物アイコンIDの生成失敗
 */
export type CharacterIconIdError = { type: "CHARACTER_ICON_ID_INVALID" };

/**
 * 登場人物アイコンID（character_icon_master の ID）
 */
export class CharacterIconId {

  static readonly MIN_VALUE = 1;
  private readonly _value: number;

  /**
   * @param iconId 登場人物アイコンID
   */
  private constructor(iconId: number) {
    this._value = iconId;
  }

  get value() {
    return this._value;
  }

  /**
   * 外部からの入力値から生成する（character_icon_master に存在するかは判定しない）
   * @param iconId 登場人物アイコンID
   * @returns 成功時は登場人物アイコンID、MIN_VALUE 以上の整数でない場合はその内容を持つ Result
   */
  static create(iconId: number): Result<CharacterIconId, CharacterIconIdError> {
    if (!Number.isInteger(iconId) || iconId < CharacterIconId.MIN_VALUE) {
      return err({ type: "CHARACTER_ICON_ID_INVALID" });
    }

    return ok(new CharacterIconId(iconId));
  }

  /**
   * 永続化済みの値など、制約を満たすことが保証された値から生成する
   * @param iconId 登場人物アイコンID
   * @returns 登場人物アイコンID
   * @throws 制約を満たさない場合（呼び出し側の不具合）
   */
  static of(iconId: number): CharacterIconId {
    return CharacterIconId.create(iconId).match(
      (id) => id,
      (error) => { throw new Error(`登場人物アイコンIDが不正です。type:${error.type} iconId:${iconId}`); },
    );
  }
}
