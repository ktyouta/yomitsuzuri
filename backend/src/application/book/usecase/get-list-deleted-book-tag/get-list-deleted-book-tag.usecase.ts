import { type IGetListDeletedBookTagRepository, type UserId } from "../../../../domain";
import { GetListDeletedBookTagResultDto } from "../../dto";

type PropsType = {
  userId: UserId;
}

/**
 * 削除済みの書籍のタグ一覧取得ユースケース
 */
export class GetListDeletedBookTagUsecase {
  constructor(private readonly repository: IGetListDeletedBookTagRepository) { }

  /**
   * @param userId タグを所有するユーザーID
   * @returns 削除済みの書籍に紐づくタグ一覧の DTO（0件の場合は空の一覧）
   */
  async execute({ userId }: PropsType): Promise<GetListDeletedBookTagResultDto> {
    const tags = await this.repository.findDeletedBookTagList(userId);
    return new GetListDeletedBookTagResultDto(tags);
  }
}
