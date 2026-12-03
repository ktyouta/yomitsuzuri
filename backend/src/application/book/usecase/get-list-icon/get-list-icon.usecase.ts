import { type IGetListIconRepository } from "../../../../domain";
import { GetListIconResultDto } from "../../dto";

/**
 * アイコン一覧取得ユースケース
 */
export class GetListIconUsecase {
  constructor(private readonly repository: IGetListIconRepository) { }

  /**
   * 書籍・作品の登録・更新で選択できるアイコンの一覧を取得する
   * @returns アイコン一覧の DTO（論理削除されていないアイコンのみ。0件の場合は空の一覧）
   */
  async execute(): Promise<GetListIconResultDto> {
    const icons = await this.repository.findIconList();
    return new GetListIconResultDto(icons);
  }
}
