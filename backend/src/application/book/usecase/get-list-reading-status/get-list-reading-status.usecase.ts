import { type IGetListReadingStatusRepository } from "../../../../domain";
import { GetListReadingStatusResultDto } from "../../dto";

/**
 * 読書状況一覧取得ユースケース
 */
export class GetListReadingStatusUsecase {
  constructor(private readonly repository: IGetListReadingStatusRepository) { }

  /**
   * 書籍の更新で選択できる読書状況の一覧を取得する
   * @returns 読書状況一覧の DTO（論理削除されていない読書状況のみ。0件の場合は空の一覧）
   */
  async execute(): Promise<GetListReadingStatusResultDto> {
    const readingStatuses = await this.repository.findReadingStatusList();
    return new GetListReadingStatusResultDto(readingStatuses);
  }
}
