import { type IGetListCharacterIconRepository } from "../../../../domain";
import { GetListCharacterIconResultDto } from "../../dto";

/**
 * 登場人物アイコン一覧取得ユースケース
 */
export class GetListCharacterIconUsecase {
  constructor(private readonly repository: IGetListCharacterIconRepository) { }

  /**
   * 登場人物の登録・更新で選択できるアイコンの一覧を取得する
   * @returns 登場人物アイコン一覧の DTO（論理削除されていないアイコンのみ。0件の場合は空の一覧）
   */
  async execute(): Promise<GetListCharacterIconResultDto> {
    const icons = await this.repository.findCharacterIconList();
    return new GetListCharacterIconResultDto(icons);
  }
}
