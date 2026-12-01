import { type IGetListTagRepository, type UserId } from "../../../../domain";
import { GetListTagResultDto } from "../../dto";

type PropsType = {
  userId: UserId;
}

/**
 * タグ一覧取得ユースケース
 */
export class GetListTagUsecase {
  constructor(private readonly repository: IGetListTagRepository) { }

  /**
   * @param userId タグを所有するユーザーID
   * @returns タグ一覧の DTO（削除されていない書籍に紐づくタグのみ。0件の場合は空の一覧）
   */
  async execute({ userId }: PropsType): Promise<GetListTagResultDto> {
    const tags = await this.repository.findTagList(userId);
    return new GetListTagResultDto(tags);
  }
}
