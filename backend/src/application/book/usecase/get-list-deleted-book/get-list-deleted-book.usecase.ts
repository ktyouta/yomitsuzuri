import { BookListPagination, BookListSort, TagName, Timestamp, type IGetListDeletedBookRepository, type UserId } from "../../../../domain";
import { GetListDeletedBookResultDto } from "../../dto";

type QueryType = {
  keyword?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
  updatedAtFrom?: string;
  updatedAtTo?: string;
  tags?: string;
  sort?: string;
  page: number;
};

type PropsType = {
  userId: UserId;
  query: QueryType;
}

/**
 * タグ名の入力値から、絞り込みに使うタグ名の一覧を生成する（不正な名称が上限の枠を使わないよう、判定・重複除去の後に上限で切る）
 * @param tags タグ名の入力値（区切り文字でつないだタグ名）
 * @returns 区切り文字で分けたうち、不正な名称を省き、前後の空白を除いた値で重複を除いたタグ名の先頭から MAX_FILTER_TAG_COUNT 個（省略・空文字の場合は空の一覧）
 */
function createFilterTagNames(tags: string | undefined) {
  if (!tags) {
    return [];
  }

  const validTagNames = tags.split(TagName.SEPARATOR).flatMap((tag) => TagName.create(tag).match((tagName) => [tagName], () => []));
  const uniqueTagNames = [...new Map(validTagNames.map((tagName) => [tagName.value, tagName])).values()];

  return uniqueTagNames.slice(0, GetListDeletedBookUsecase.MAX_FILTER_TAG_COUNT);
}

/**
 * 削除済みの書籍一覧（ゴミ箱）取得ユースケース
 */
export class GetListDeletedBookUsecase {
  // 1ページあたりの最大取得件数（書籍一覧とは独立して変えられるように別に持つ）
  static readonly PAGE_SIZE = 30;
  // 絞り込みに使うタグ名の最大数（タグ名ごとに条件を足すため、D1 のバインドパラメータの上限に収める。書籍一覧とは独立して変えられるように別に持つ）
  static readonly MAX_FILTER_TAG_COUNT = 20;

  constructor(private readonly repository: IGetListDeletedBookRepository) { }

  /**
   * @param userId 書籍を所有するユーザーID
   * @param query 検索条件（日時は From 以上・To 未満で絞り込む。タグ名は区切り文字でつなぎ、すべてを持つ書籍に絞り込む。ページ番号は1始まり）
   * @returns 指定ページの削除済みの書籍一覧・全件数・総ページ数（0件の場合は空の一覧）。
   * 検索条件の不正な値はエラーにせず無視する（形式が不正な日時は条件から外し、不正な並び順は既定の並び順（更新日時の降順）、不正なページ番号は1ページ目として扱う。
   * タグ名は不正な名称を外し、前後の空白を除いた値で重複を除いて、先頭から MAX_FILTER_TAG_COUNT 個を使う）
   */
  async execute({ userId, query }: PropsType): Promise<GetListDeletedBookResultDto> {
    // 検索条件の不正な値は無視する（日時は条件から外し、並び順は既定の並び順、ページ番号は1ページ目にする）
    const deletedBookListQuery = {
      keyword: query.keyword,
      createdAtFrom: !query.createdAtFrom ? undefined : Timestamp.fromInput(query.createdAtFrom).unwrapOr(undefined),
      createdAtTo: !query.createdAtTo ? undefined : Timestamp.fromInput(query.createdAtTo).unwrapOr(undefined),
      updatedAtFrom: !query.updatedAtFrom ? undefined : Timestamp.fromInput(query.updatedAtFrom).unwrapOr(undefined),
      updatedAtTo: !query.updatedAtTo ? undefined : Timestamp.fromInput(query.updatedAtTo).unwrapOr(undefined),
      tagNames: createFilterTagNames(query.tags),
      bookListSort: BookListSort.create(query.sort).unwrapOr(BookListSort.DEFAULT),
      page: BookListPagination.create(query.page).unwrapOr(BookListPagination.FIRST),
    };
    const [list, total] = await Promise.all([
      this.repository.findDeletedBookList(userId, deletedBookListQuery, GetListDeletedBookUsecase.PAGE_SIZE),
      this.repository.countDeletedBook(userId, deletedBookListQuery),
    ]);
    const totalPages = Math.ceil(total / GetListDeletedBookUsecase.PAGE_SIZE);

    return new GetListDeletedBookResultDto(list, total, totalPages);
  }
}
