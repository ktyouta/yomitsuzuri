import { err, ok, type Result } from "neverthrow";
import { ContentCopySourceListPagination, WorkId, type IGetListContentCopySourceRepository, type UserId } from "../../../../domain";
import { GetListContentCopySourceResultDto } from "../../dto";

export type GetListContentCopySourceError = { type: "NOT_FOUND" };

type QueryType = {
  keyword?: string;
  page: number;
};

type PropsType = {
  userId: UserId;
  workId: string;
  query: QueryType;
}

/**
 * コピー元の作品一覧取得ユースケース
 */
export class GetListContentCopySourceUsecase {
  // 1ページあたりの最大取得件数
  static readonly PAGE_SIZE = 30;

  constructor(private readonly repository: IGetListContentCopySourceRepository) { }

  /**
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID
   * @param query 検索条件（keyword は作品名または書籍名の部分一致。ページ番号は1始まり）
   * @returns 成功時は、コピー元に選べる作品（コピー先を除く）のうち指定ページの一覧・全件数・総ページ数の DTO（0件の場合は空の一覧。不正なページ番号は1ページ目として扱う）。
   * コピー先の作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は NOT_FOUND（一覧・件数は問い合わせない）
   * @throws workId が空の場合（DB は問い合わせない）
   */
  async execute({ userId, workId, query }: PropsType): Promise<Result<GetListContentCopySourceResultDto, GetListContentCopySourceError>> {
    const id = WorkId.of(workId);

    // コピー先の作品の存在・所有者チェック
    if (!(await this.repository.findWork(userId, id))) {
      return err({ type: "NOT_FOUND" });
    }

    const listQuery = {
      keyword: query.keyword,
      page: ContentCopySourceListPagination.create(query.page).unwrapOr(ContentCopySourceListPagination.FIRST),
    };
    const [list, total] = await Promise.all([
      this.repository.findSourceWorkList(userId, id, listQuery, GetListContentCopySourceUsecase.PAGE_SIZE),
      this.repository.countSourceWork(userId, id, listQuery),
    ]);
    const totalPages = Math.ceil(total / GetListContentCopySourceUsecase.PAGE_SIZE);

    return ok(new GetListContentCopySourceResultDto(list, total, totalPages));
  }
}
