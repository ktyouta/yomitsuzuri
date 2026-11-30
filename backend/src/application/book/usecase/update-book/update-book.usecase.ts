import { err, ok, Result } from "neverthrow";
import { AuthorName, BookId, BookMemo, BookTitle, CurrentPage, IconId, PublishedDate, ReadingStatusId, TagName, Timestamp, WorkId, WorkSort, type AddTagItemType, type AuthorNameError, type BookMemoError, type BookTitleError, type BookTitleUniquenessDomainService, type BookTitleUniquenessError, type BookUpdateError, type CurrentPageError, type IconIdError, type IconValidityDomainService, type IUpdateBookRepository, type PublishedDateError, type ReadingStatusIdError, type ReadingStatusValidityDomainService, type TagAddError, type TagNameError, type TimestampError, type UserId, type WorkIdError, type WorkSortError } from "../../../../domain";
import { UpdateBookResultDto } from "../../dto";

/**
 * 書籍更新の入力値の制約違反（field は入力値の項目名。作品は `works.{作品の添字}.{項目名}`、著者は `authorNames.{著者の添字}.name`、タグは `tags.{タグの添字}.name`）
 */
export type UpdateBookInputError =
    | { field: "title"; error: BookTitleError }
    | { field: "publishedDate"; error: PublishedDateError }
    | { field: "readingStatus"; error: ReadingStatusIdError }
    | { field: "currentPage"; error: CurrentPageError }
    | { field: "memo"; error: BookMemoError }
    | { field: "iconId"; error: IconIdError }
    | { field: "updatedAt"; error: TimestampError }
    | { field: `works.${number}.id`; error: WorkIdError }
    | { field: `works.${number}.sort`; error: WorkSortError }
    | { field: `authorNames.${number}.name`; error: AuthorNameError }
    | { field: `tags.${number}.name`; error: TagNameError };

export type UpdateBookError =
    | { type: "INVALID_INPUT"; errors: UpdateBookInputError[] }
    | BookTitleUniquenessError
    | { type: "NOT_FOUND" }
    | { type: "INVALID_ICON" }
    | { type: "INVALID_READING_STATUS" }
    | BookUpdateError
    | TagAddError;

type UpdateWorkBody = {
    id: string;
    sort: number;
};

type UpdateAuthorBody = {
    name: string;
};

type UpdateTagBody = {
    id?: string;
    name: string;
}

type UpdateBookBody = {
    title: string;
    publishedDate?: string | null;
    readingStatus: number;
    currentPage?: number | null;
    memo?: string | null;
    iconId: number;
    works: UpdateWorkBody[];
    updatedAt: string;
    authorNames: UpdateAuthorBody[];
    tags: UpdateTagBody[];
};

type PropsType = {
    userId: UserId;
    bookId: string;
    body: UpdateBookBody;
}

/**
 * 作品1件分の入力値から、作品の並び替えの内容を生成する
 * @param work 作品の入力値
 * @param index 作品の添字（制約違反の項目名に使う）
 * @returns 成功時は作品の並び替えの内容、制約違反時はその作品の違反すべて
 */
function createWorkParam(work: UpdateWorkBody, index: number) {
    // 作品 ID の形式は判定せず、存在しない ID は集約の作品の照合で検出する
    return Result.combineWithAllErrors([
        WorkId.fromInput(work.id).mapErr((error): UpdateBookInputError => ({ field: `works.${index}.id`, error })),
        WorkSort.create(work.sort).mapErr((error): UpdateBookInputError => ({ field: `works.${index}.sort`, error })),
    ]).map(([id, sort]) => ({ id, sort }));
}

/**
 * 著者の入力値から、著者名の一覧を生成する（空欄・空白のみの著者は省く）
 * @param authors 著者の入力値
 * @returns 成功時は入力順の著者名、制約違反時は違反すべて（項目名の添字は、空欄を省く前の位置）
 */
function createAuthorNames(authors: UpdateAuthorBody[]) {
    return Result.combineWithAllErrors(
        authors.flatMap((author, index) => {
            if (!author.name.trim()) {
                return [];
            }
            return [AuthorName.create(author.name).mapErr((error): UpdateBookInputError => ({ field: `authorNames.${index}.name`, error }))];
        }),
    );
}

/**
 * タグの入力値から、タグの集約に追加するタグの指定を生成する
 * ID を持つタグは既存のタグとして ID だけを使い、名前は検証しない。ID を持たないタグは新規のタグとして名前を検証する（空欄・空白のみは省く）
 * @param tags タグの入力値
 * @returns 成功時は入力順のタグの指定、制約違反時は違反すべて（項目名の添字は、空欄を省く前の位置）
 */
function createTags(tags: UpdateTagBody[]) {
    return Result.combineWithAllErrors(
        tags.flatMap((tag, index): Result<AddTagItemType, UpdateBookInputError>[] => {
            if (tag.id !== undefined) {
                return [ok({ id: tag.id })];
            }
            if (!tag.name.trim()) {
                return [];
            }
            return [TagName.create(tag.name)
                .map((name) => ({ id: null, name }))
                .mapErr((error): UpdateBookInputError => ({ field: `tags.${index}.name`, error }))];
        }),
    );
}

export class UpdateBookUsecase {

    constructor(private readonly updateBookRepository: IUpdateBookRepository,
        private readonly uniquenessService: BookTitleUniquenessDomainService,
        private readonly iconValidityService: IconValidityDomainService,
        private readonly readingStatusValidityService: ReadingStatusValidityDomainService,) { }

    /**
     * 書籍更新
     * 書籍情報を更新し、書籍に収録された削除されていない作品の表示順を並び替える（作品の追加・削除・復元と、作品名・メモ・アイコンの変更は行わない）。
     * 著者は入力の内容で全件を入れ替え、入力順に表示順を振る。著者名が空欄・空白のみの著者は、エラーにせず省く。
     * タグは入力の内容で書籍のタグを全件入れ替え、入力順に表示順を振る。ID を持つタグは既存のタグとして付け（名前は検証しない）、ID を持たないタグは新規に作成して付ける（名前が空欄・空白のみのタグは、エラーにせず省く）。
     * @param userId 書籍を所有するユーザーID
     * @param bookId 更新対象の書籍ID
     * @param body 書籍の更新内容、削除されていない作品の ID と表示順（削除済みの作品を含めると WORKS_MISMATCH）、著者名、タグ、画面の表示時点の書籍の更新日時
     * @returns 成功時は更新後の書籍と作品の DTO（作品は削除済みを含む）。
     * 入力値が制約を満たさない（違反はすべて返し、DB は問い合わせない）・書籍が存在しない・書籍のアイコンが無効・読書状況が無効・同名書籍が存在する（自身を除き、削除済みを含む。削除済みだけの場合は DUPLICATE_DELETED_TITLE）・
     * 存在しない ID のタグを指定した（INVALID_TAG_ID）・新規のタグの名前が既存のタグと重複する（EXISTING_TAG_NAME）・新規のタグ同士で名前が重複する（DUPLICATE_TAG_NAME）・
     * 画面の表示後に書籍が更新された（保存時に更新されていた場合を含む）・作品の指定に誤りがある・作品の指定が既存の作品と一致しない・作品が不変条件に違反する・著者名が重複する（DUPLICATE_AUTHOR_NAME）・
     * 同じタグを重複して指定した（DUPLICATE_TAG）場合はエラー（いずれも保存しない）
     * @throws bookId が空の場合（DB は問い合わせない）
     */
    async execute({ userId, bookId, body }: PropsType): Promise<Result<UpdateBookResultDto, UpdateBookError>> {
        const id = BookId.of(bookId);

        // 入力値の制約チェック
        const input = Result.combineWithAllErrors([
            Result.combineWithAllErrors([
                BookTitle.create(body.title).mapErr((error): UpdateBookInputError => ({ field: "title", error })),
                PublishedDate.create(body.publishedDate).mapErr((error): UpdateBookInputError => ({ field: "publishedDate", error })),
                ReadingStatusId.create(body.readingStatus).mapErr((error): UpdateBookInputError => ({ field: "readingStatus", error })),
                CurrentPage.create(body.currentPage).mapErr((error): UpdateBookInputError => ({ field: "currentPage", error })),
                BookMemo.create(body.memo).mapErr((error): UpdateBookInputError => ({ field: "memo", error })),
                IconId.create(body.iconId).mapErr((error): UpdateBookInputError => ({ field: "iconId", error })),
                Timestamp.fromInput(body.updatedAt).mapErr((error): UpdateBookInputError => ({ field: "updatedAt", error })),
            ]),
            Result.combineWithAllErrors(body.works.map(createWorkParam)).mapErr((errors) => errors.flat()),
            createAuthorNames(body.authorNames),
            createTags(body.tags),
        ]);
        if (input.isErr()) {
            return err({ type: "INVALID_INPUT", errors: input.error.flat() });
        }
        const [[title, publishedDate, readingStatusId, currentPage, memo, iconId, expectedUpdatedAt], works, authorNames, tags] = input.value;

        // 更新対象の書籍を取得
        const book = await this.updateBookRepository.findBook(userId, id);
        if (!book) {
            return err({ type: "NOT_FOUND" });
        }

        // アイコンチェック
        const invalidIconIds = await this.iconValidityService.findInvalid([iconId]);
        if (invalidIconIds.length > 0) {
            return err({ type: "INVALID_ICON" });
        }

        // 読書状況チェック
        if (!(await this.readingStatusValidityService.isValid(readingStatusId))) {
            return err({ type: "INVALID_READING_STATUS" });
        }

        // タイトルの重複チェック
        const uniqueness = await this.uniquenessService.validate(userId, id, title);
        if (uniqueness.isErr()) {
            return err(uniqueness.error);
        }

        // タグを追加
        const tag = await this.updateBookRepository.findTag(userId);
        const tagAddResult = tag.add({ tags });
        if (tagAddResult.isErr()) {
            return err(tagAddResult.error);
        }
        const { created, tags: bookTags } = tagAddResult.value;

        // 書籍情報更新・作品の並び替え
        const updateResult = book.update({
            title,
            publishedDate,
            readingStatus: readingStatusId,
            currentPage,
            memo,
            iconId,
            works,
            expectedUpdatedAt,
            updatedAt: Timestamp.create(),
            authorNames,
            tags: bookTags,
        });
        if (updateResult.isErr()) {
            return err(updateResult.error);
        }

        // 更新（取得後に他の操作で更新されていた場合は保存されない）
        const saved = await this.updateBookRepository.updateBook(book, created, expectedUpdatedAt);
        if (!saved) {
            return err({ type: "CONFLICT_BOOK" });
        }

        return ok(new UpdateBookResultDto(book));
    };
}
