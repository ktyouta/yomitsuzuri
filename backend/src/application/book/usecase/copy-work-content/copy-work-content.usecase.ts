import { err, ok, Result } from "neverthrow";
import { WorkId, type CharacterAddError, type CharacterAgeError, type CharacterCharacteristicError, type CharacterMemoError, type CharacterNameError, type CharacterOccupationError, type GenderIdError, type ICopyWorkContentRepository, type UserId } from "../../../../domain";
import { CopyWorkContentResultDto } from "../../dto";

/**
 * 登場人物作成の入力値の制約違反（field は入力値の項目名）
 */
export type CopyWorkContentInputError =
  | { field: "name"; error: CharacterNameError }
  | { field: "age"; error: CharacterAgeError }
  | { field: "genderId"; error: GenderIdError }
  | { field: "occupation"; error: CharacterOccupationError }
  | { field: "characteristic"; error: CharacterCharacteristicError }
  | { field: "memo"; error: CharacterMemoError };

export type CopyWorkContentError =
  | { type: "INVALID_INPUT"; errors: CopyWorkContentInputError[] }
  | { type: "NOT_FOUND" }
  | { type: "NOT_FOUND_SOURCE_WORK" }
  | { type: "INVALID_GENDER" }
  | CharacterAddError;

type CopyWorkContentBody = {
  sourceWorkId: string;
  isCopyCharacter: boolean;
};

type PropsType = {
  userId: UserId;
  workId: string;
  body: CopyWorkContentBody;
}

/**
 * 登場人物作成ユースケース
 */
export class CopyWorkContentUsecase {
  constructor(private readonly CopyWorkContentRepository: ICopyWorkContentRepository) { }

  /**
   * 登場人物作成
   * @param userId 書籍を所有するユーザーID
   * @param workId 登場人物を追加する作品ID
   * @param body 登場人物の登録内容
   * @returns 成功時は作成した登場人物の DTO。
   * 入力値が制約を満たさない（違反はすべて返し、DB は問い合わせない）・作品が存在しない（他ユーザーの書籍の作品・作品または書籍が論理削除済みを含む）・
   * 性別が無効・作品内に同名の登場人物が存在する（削除済みを含む。削除済みだけの場合は DUPLICATE_DELETED_NAME）場合はエラー（いずれも保存しない）
   * @throws workId が空の場合（DB は問い合わせない）
   */
  async execute({ userId, workId, body }: PropsType): Promise<Result<CopyWorkContentResultDto, CopyWorkContentError>> {
    const { isCopyCharacter } = body;
    const id = WorkId.of(workId);
    const sourceWorkId = WorkId.of(body.sourceWorkId);

    // 作品の存在・所有者チェック
    if (!(await this.CopyWorkContentRepository.findWork(userId, id))) {
      return err({ type: "NOT_FOUND" });
    }

    // コピー元作品の存在・所有者チェック
    if (!(await this.CopyWorkContentRepository.findSourceWork(userId, sourceWorkId))) {
      return err({ type: "NOT_FOUND_SOURCE_WORK" });
    }

    // 人物をコピー
    if (isCopyCharacter) {
      const [characters, sourceCharacters] = await Promise.all([
        this.CopyWorkContentRepository.findWorkCharacters(userId, id),
        this.CopyWorkContentRepository.findSourceWorkCharacters(userId, sourceWorkId)
      ]);

      characters.copy({
        sourceWorkId: sourceWorkId,
        characters: sourceCharacters
      });
    }

    return ok(new CopyWorkContentResultDto({
      characters: {
        copied: [],
        skipped: []
      }
    }));
  }
}
