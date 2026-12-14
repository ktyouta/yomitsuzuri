import { err, ok, type Result } from "neverthrow";
import { WordId, type IGetWordRepository, type UserId } from "../../../../domain";
import { GetWordResultDto } from "../../dto";

export type GetWordError = { type: "NOT_FOUND" };

type PropsType = {
  userId: UserId;
  wordId: string;
}

/**
 * 気になるワード詳細取得ユースケース
 */
export class GetWordUsecase {
  constructor(private readonly repository: IGetWordRepository) { }

  /**
   * @param userId 書籍を所有するユーザーID
   * @param wordId 気になるワードID
   * @returns 成功時は気になるワードの DTO（論理削除済みの気になるワードを含む）、気になるワードが存在しない・他ユーザーの書籍の気になるワード・作品または書籍が論理削除済みの場合は NOT_FOUND
   * @throws wordId が空の場合（気になるワードは問い合わせない）
   */
  async execute({ userId, wordId }: PropsType): Promise<Result<GetWordResultDto, GetWordError>> {
    const word = await this.repository.findWord(userId, WordId.of(wordId));
    if (!word) {
      return err({ type: "NOT_FOUND" });
    }

    return ok(new GetWordResultDto(word));
  }
}
