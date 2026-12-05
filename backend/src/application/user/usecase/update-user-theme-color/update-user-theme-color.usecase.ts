import { err, ok, Result } from "neverthrow";
import { UserThemeColor, type IUpdateUserThemeColorRepository, type UserId, type UserThemeColorError } from "../../../../domain";
import { UpdateUserThemeColorResultDto } from "../../dto";

/**
 * テーマカラー更新の入力値の制約違反（field は入力値の項目名）
 */
export type UpdateUserThemeColorInputError =
  | { field: "themeColor"; error: UserThemeColorError };

export type UpdateUserThemeColorError =
  | { type: "NOT_FOUND" }
  | { type: "INVALID_INPUT"; errors: UpdateUserThemeColorInputError[] };

type PropsType = {
  userId: UserId;
  themeColor: string;
}

/**
 * ユーザーテーマカラー更新ユースケース
 */
export class UpdateUserThemeColorUsecase {
  constructor(private readonly repository: IUpdateUserThemeColorRepository) { }

  /**
   * テーマカラーを更新する
   * @param userId 更新対象のユーザーID
   * @param themeColor 更新後のテーマカラー
   * @returns 成功時は更新後のテーマカラーの DTO。選択できる色でない場合は INVALID_INPUT（DB は問い合わせない）。
   * 対象ユーザーが存在しない（削除済みを含む）場合は NOT_FOUND（更新しない）
   */
  async execute({ userId, themeColor }: PropsType): Promise<Result<UpdateUserThemeColorResultDto, UpdateUserThemeColorError>> {
    // 入力値の制約チェック
    const input = Result.combineWithAllErrors([
      UserThemeColor.create(themeColor).mapErr((error): UpdateUserThemeColorInputError => ({ field: "themeColor", error })),
    ]);
    if (input.isErr()) {
      return err({ type: "INVALID_INPUT", errors: input.error });
    }
    const [userThemeColor] = input.value;

    const user = await this.repository.findUser(userId);
    if (!user) {
      return err({ type: "NOT_FOUND" });
    }

    user.updateThemeColor(userThemeColor);

    if (!(await this.repository.updateThemeColor(user))) {
      return err({ type: "NOT_FOUND" });
    }

    return ok(new UpdateUserThemeColorResultDto(user.themeColor));
  }
}
