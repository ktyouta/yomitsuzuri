import { type IGetListGenderRepository } from "../../../../domain";
import { GetListGenderResultDto } from "../../dto";

/**
 * 性別一覧取得ユースケース
 */
export class GetListGenderUsecase {
  constructor(private readonly repository: IGetListGenderRepository) { }

  /**
   * 登場人物の登録・更新で選択できる性別の一覧を取得する
   * @returns 性別一覧の DTO（論理削除されていない性別のみ。0件の場合は空の一覧）
   */
  async execute(): Promise<GetListGenderResultDto> {
    const genders = await this.repository.findGenderList();
    return new GetListGenderResultDto(genders);
  }
}
