import { err, ok, Result } from "neverthrow";
import { AuthorName, BookAggregate, BookMemo, BookTitle, CurrentPage, IconId, PublishedDate, TagName, Timestamp, type AddTagItemType, type AuthorNameError, type BookCreateError, type BookMemoError, type BookTitleError, type BookTitleUniquenessDomainService, type BookTitleUniquenessError, type CurrentPageError, type IconIdError, type IconValidityDomainService, type ICreateBookRepository, type PublishedDateError, type TagAddError, type TagNameError, type UserId } from "../../../../domain";
import { CreateBookResultDto } from "../../dto";

/**
 * 書籍作成の入力値の制約違反（field は入力値の項目名。著者は `authorNames.{著者の添字}.name`、タグは `tags.{タグの添字}.name`）
 */
export type CreateBookInputError =
  | { field: "title"; error: BookTitleError }
  | { field: "publishedDate"; error: PublishedDateError }
  | { field: "currentPage"; error: CurrentPageError }
  | { field: "memo"; error: BookMemoError }
  | { field: "iconId"; error: IconIdError }
  | { field: `authorNames.${number}.name`; error: AuthorNameError }
  | { field: `tags.${number}.name`; error: TagNameError };

export type CreateBookError =
  | { type: "INVALID_INPUT"; errors: CreateBookInputError[] }
  | BookTitleUniquenessError
  | { type: "INVALID_ICON" }
  | BookCreateError
  | TagAddError;

type CreateAuthorBody = {
  name: string;
};

type CreateTagBody = {
  id?: string;
  name: string;
}

type CreateBookBody = {
  title: string;
  publishedDate?: string | null;
  currentPage?: number | null;
  memo?: string | null;
  iconId: number;
  authorNames: CreateAuthorBody[];
  tags: CreateTagBody[];
};

type PropsType = {
  userId: UserId;
  body: CreateBookBody;
}

/**
 * 著者の入力値から、著者名の一覧を生成する（空欄・空白のみの著者は省く）
 * @param authors 著者の入力値
 * @returns 成功時は入力順の著者名、制約違反時は違反すべて（項目名の添字は、空欄を省く前の位置）
 */
function createAuthorNames(authors: CreateAuthorBody[]) {
  return Result.combineWithAllErrors(
    authors.flatMap((author, index) => {
      if (!author.name.trim()) {
        return [];
      }
      return [AuthorName.create(author.name).mapErr((error): CreateBookInputError => ({ field: `authorNames.${index}.name`, error }))];
    }),
  );
}

/**
 * タグの入力値から、タグの集約に追加するタグの指定を生成する
 * ID を持つタグは既存のタグとして ID だけを使い、名前は検証しない。ID を持たないタグは新規のタグとして名前を検証する（空欄・空白のみは省く）
 * @param tags タグの入力値
 * @returns 成功時は入力順のタグの指定、制約違反時は違反すべて（項目名の添字は、空欄を省く前の位置）
 */
function createTags(tags: CreateTagBody[]) {
  return Result.combineWithAllErrors(
    tags.flatMap((tag, index): Result<AddTagItemType, CreateBookInputError>[] => {
      if (tag.id !== undefined) {
        return [ok({ id: tag.id })];
      }
      if (!tag.name.trim()) {
        return [];
      }
      return [TagName.create(tag.name)
        .map((name) => ({ id: null, name }))
        .mapErr((error): CreateBookInputError => ({ field: `tags.${index}.name`, error }))];
    }),
  );
}

/**
 * 書籍作成ユースケース
 */
export class CreateBookUsecase {
  constructor(private readonly createBookRepository: ICreateBookRepository,
    private readonly uniquenessService: BookTitleUniquenessDomainService,
    private readonly iconValidityService: IconValidityDomainService,
  ) { }

  /**
   * 書籍作成
   * 書籍タイトルと同名・書籍と同じアイコンの作品を1件、あわせて作成する。
   * 著者は入力順に表示順を振って作成する。著者名が空欄・空白のみの著者は、エラーにせず省く。
   * タグは入力順に表示順を振って書籍に付ける。ID を持つタグは既存のタグとして使い、ID を持たないタグは新規のタグとして作成する。名前が空欄・空白のみの新規のタグは、エラーにせず省く。
   * @param userId 書籍を所有するユーザーID
   * @param body 書籍の登録内容
   * @returns 成功時は作成した書籍と作品の DTO。
   * 入力値が制約を満たさない（違反はすべて返し、DB は問い合わせない）・アイコンが無効・
   * 指定した ID のタグが存在しない（INVALID_TAG_ID）・新規のタグの名前が既存のタグと重複する（EXISTING_TAG_NAME）・新規のタグ同士で名前が重複する（DUPLICATE_TAG_NAME）・
   * 著者名が重複する（DUPLICATE_AUTHOR_NAME）・同じタグが重複する（DUPLICATE_TAG）・
   * 同名書籍が存在する（削除済みを含む。削除済みだけの場合は DUPLICATE_DELETED_TITLE）場合はエラー（いずれも保存しない）
   */
  async execute({ userId, body }: PropsType): Promise<Result<CreateBookResultDto, CreateBookError>> {

    // 入力値の制約チェック
    const input = Result.combineWithAllErrors([
      Result.combineWithAllErrors([
        BookTitle.create(body.title).mapErr((error): CreateBookInputError => ({ field: "title", error })),
        PublishedDate.create(body.publishedDate).mapErr((error): CreateBookInputError => ({ field: "publishedDate", error })),
        CurrentPage.create(body.currentPage).mapErr((error): CreateBookInputError => ({ field: "currentPage", error })),
        BookMemo.create(body.memo).mapErr((error): CreateBookInputError => ({ field: "memo", error })),
        IconId.create(body.iconId).mapErr((error): CreateBookInputError => ({ field: "iconId", error })),
      ]),
      createAuthorNames(body.authorNames),
      createTags(body.tags),
    ]);
    if (input.isErr()) {
      return err({ type: "INVALID_INPUT", errors: input.error.flat() });
    }

    const [[title, publishedDate, currentPage, memo, iconId], authorNames, tags] = input.value;
    // アイコンの実在・有効性チェック（icon_master が唯一の真実源のため、値オブジェクトではなくここで判定する）
    if (!(await this.iconValidityService.isValid(iconId))) {
      return err({ type: "INVALID_ICON" });
    }

    // タグを追加
    const tag = await this.createBookRepository.findTag(userId);
    const tagAddResult = tag.add({ tags });
    if (tagAddResult.isErr()) {
      return err(tagAddResult.error);
    }
    const { created, tags: bookTags } = tagAddResult.value;

    // 書籍集約（書籍タイトルと同名の作品を1件含む）
    const createdBookResult = BookAggregate.create({ userId, title, publishedDate, currentPage, memo, iconId, updatedAt: Timestamp.create(), authorNames, tags: bookTags });
    if (createdBookResult.isErr()) {
      return err(createdBookResult.error);
    }
    const book = createdBookResult.value;

    // タイトル重複
    const uniqueness = await this.uniquenessService.validate(userId, book.id, title);
    if (uniqueness.isErr()) {
      return err(uniqueness.error);
    }

    await this.createBookRepository.createBook(book, created);

    return ok(new CreateBookResultDto(book));
  }
}
