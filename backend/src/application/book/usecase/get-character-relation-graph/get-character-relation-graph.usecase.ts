import { err, ok, type Result } from "neverthrow";
import { WorkId, type IGetCharacterRelationGraphRepository, type UserId } from "../../../../domain";
import { GetCharacterRelationGraphResultDto } from "../../dto";

export type GetCharacterRelationGraphError = { type: "NOT_FOUND" };

type PropsType = {
  userId: UserId;
  workId: string;
}

/**
 * 人物相関図取得ユースケース
 */
export class GetCharacterRelationGraphUsecase {
  constructor(private readonly repository: IGetCharacterRelationGraphRepository) { }

  /**
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 成功時は作品名・登場人物一覧・登場人物関係一覧の DTO（人物・関係が0件の場合は空の一覧）、作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は NOT_FOUND
   * @throws workId が空の場合（作品・人物・関係は問い合わせない）
   */
  async execute({ userId, workId }: PropsType): Promise<Result<GetCharacterRelationGraphResultDto, GetCharacterRelationGraphError>> {
    const id = WorkId.of(workId);

    const [work, characters, relations] = await Promise.all([
      this.repository.findWork(userId, id),
      this.repository.findCharacter(userId, id),
      this.repository.findCharacterRelation(userId, id),
    ]);

    if (!work) {
      return err({ type: "NOT_FOUND" });
    }

    return ok(new GetCharacterRelationGraphResultDto(work.title, characters, relations));
  }
}
