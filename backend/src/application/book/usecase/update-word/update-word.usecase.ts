import { err, ok, Result } from "neverthrow";
import { WordId, WordMemo, WordPage, WordText, type IUpdateWordRepository, type UserId, type WordMemoError, type WordPageError, type WordTextError, type WordUpdateError } from "../../../../domain";
import { UpdateWordResultDto } from "../../dto";

/**
 * 気になるワード更新の入力値の制約違反（field は入力値の項目名）
 */
export type UpdateWordInputError =
  | { field: "text"; error: WordTextError }
  | { field: "memo"; error: WordMemoError }
  | { field: "page"; error: WordPageError };

export type UpdateWordError =
  | { type: "INVALID_INPUT"; errors: UpdateWordInputError[] }
  | { type: "NOT_FOUND" }
  | WordUpdateError;

type UpdateWordBody = {
  text: string;
  memo?: string | null;
  page?: number | null;
};

type PropsType = {
  userId: UserId;
  wordId: string;
  body: UpdateWordBody;
}

/**
 * 気になるワード更新ユースケース
 */
export class UpdateWordUsecase {
  constructor(private readonly updateWordRepository: IUpdateWordRepository) { }

  /**
   * 気になるワード更新（ワード・メモ・ページを置き換える。ID・作品・削除フラグは変えない）
   * @param userId 書籍を所有するユーザーID
   * @param wordId 更新する気になるワードID
   * @param body 気になるワードの更新内容
   * @returns 成功時は更新した気になるワードの DTO。
   * 入力値が制約を満たさない（違反はすべて返し、DB は問い合わせない）・気になるワードが存在しない（他ユーザーの書籍の気になるワード・気になるワード、作品または書籍が論理削除済みを含む）・
   * 気になるワードの取得後に他の操作で削除された（WORD_NOT_FOUND）・作品内に自身以外の同じワードが存在する（削除済みを含む。削除済みだけの場合は DUPLICATE_DELETED_TEXT）場合はエラー（いずれも保存しない）
   * @throws wordId が空の場合（DB は問い合わせない）
   */
  async execute({ userId, wordId, body }: PropsType): Promise<Result<UpdateWordResultDto, UpdateWordError>> {
    const id = WordId.of(wordId);

    // 入力値の制約チェック
    const input = Result.combineWithAllErrors([
      WordText.create(body.text).mapErr((error): UpdateWordInputError => ({ field: "text", error })),
      WordMemo.create(body.memo).mapErr((error): UpdateWordInputError => ({ field: "memo", error })),
      WordPage.create(body.page).mapErr((error): UpdateWordInputError => ({ field: "page", error })),
    ]);
    if (input.isErr()) {
      return err({ type: "INVALID_INPUT", errors: input.error });
    }
    const [text, memo, page] = input.value;

    // 気になるワードの存在・所有者チェック
    const word = await this.updateWordRepository.findWord(userId, id);
    if (!word) {
      return err({ type: "NOT_FOUND" });
    }

    // 作品内のワードで更新（ワードの重複は集約で判定する。自身は除外する）
    const workWords = await this.updateWordRepository.findWorkWords(userId, word.workId);
    const updated = workWords.update({ id: word.id, text, memo, page });
    if (updated.isErr()) {
      return err(updated.error);
    }

    await this.updateWordRepository.updateWord(updated.value);

    return ok(new UpdateWordResultDto(updated.value));
  }
}
