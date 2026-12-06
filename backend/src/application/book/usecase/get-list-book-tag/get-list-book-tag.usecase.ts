import { type IGetListBookTagRepository, type UserId } from "../../../../domain";
import { GetListBookTagResultDto } from "../../dto";

type PropsType = {
  userId: UserId;
}

/**
 * 削除されていない書籍のタグ一覧取得ユースケース
 */
export class GetListBookTagUsecase {
  constructor(private readonly repository: IGetListBookTagRepository) { }

  /**
   * @param userId タグを所有するユーザーID
   * @returns 削除されていない書籍に紐づくタグ一覧の DTO（0件の場合は空の一覧）
   */
  async execute({ userId }: PropsType): Promise<GetListBookTagResultDto> {
    const tags = await this.repository.findBookTagList(userId);
    return new GetListBookTagResultDto(tags);
  }
}
