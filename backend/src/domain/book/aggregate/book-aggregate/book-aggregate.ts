import { err, ok, type Result } from "neverthrow";
import type { Timestamp, UserId } from "../../../shared";
import { AuthorEntity, TagEntity, type AuthorSnapshotType } from "../../entity";
import { WorkEntity, type WorkSnapshotType } from "../../entity/work-entity/work-entity";
import { AuthorName, AuthorSortOrder, BookId, BookTagId, ReadingStatusId, TagId, TagName, TagSortOrder, WorkMemo, WorkSort, WorkTitle, type BookMemo, type BookTitle, type CurrentPage, type IconId, type PublishedDate, type WorkId } from "../../value-object";

type CreateBookParamType = {
    userId: UserId;
    title: BookTitle;
    publishedDate: PublishedDate;
    currentPage: CurrentPage;
    memo: BookMemo;
    iconId: IconId;
    /** 作成日時（書籍と、自動で作成する作品の更新日時にする） */
    updatedAt: Timestamp;
    authorNames: AuthorName[];
    tags: TagEntity[];
};

type BookAggregateReconstructParamType = {
    id: BookId;
    userId: UserId;
    title: BookTitle;
    publishedDate: PublishedDate;
    readingStatusId: ReadingStatusId;
    currentPage: CurrentPage;
    memo: BookMemo;
    iconId: IconId;
    deleteFlg: boolean;
    works: WorkEntity[];
    updatedAt: Timestamp;
    authors: AuthorEntity[];
    tags: BookTagItemType[];
};

type UpdateWorkSortParamType = {
    id: WorkId;
    sort: WorkSort;
}

type UpdateBookParamType = {
    title: BookTitle;
    publishedDate: PublishedDate;
    readingStatus: ReadingStatusId;
    currentPage: CurrentPage;
    memo: BookMemo;
    iconId: IconId;
    works: UpdateWorkSortParamType[];
    /** 画面の表示時点の書籍の更新日時（排他チェックに使う） */
    expectedUpdatedAt: Timestamp;
    /** 更新後の書籍の更新日時 */
    updatedAt: Timestamp;
    authorNames: AuthorName[];
    tags: TagEntity[];
};

type DeleteBookParamType = {
    updatedAt: Timestamp;
    expectedUpdatedAt: Timestamp;
};

type RestoreBookParamType = {
    /** 復元後の書籍・作品の更新日時 */
    updatedAt: Timestamp;
    /** 画面の表示時点の書籍の更新日時（排他チェックに使う） */
    expectedUpdatedAt: Timestamp;
};

type CreateSingleWorkParamType = {
    title: WorkTitle;
    memo: WorkMemo;
    iconId: IconId;
    updatedAt: Timestamp;
};

type UpdateSingleWorkParamType = {
    id: WorkId;
    title: WorkTitle;
    memo: WorkMemo;
    iconId: IconId;
    /** 画面の表示時点の作品の更新日時（排他チェックに使う） */
    expectedUpdatedAt: Timestamp;
    /** 更新後の作品の更新日時 */
    updatedAt: Timestamp;
};

type DeleteWorkParamType = {
    id: WorkId;
    expectedUpdatedAt: Timestamp;
    updatedAt: Timestamp;
};

type RestoreWorkParamType = {
    id: WorkId;
    expectedUpdatedAt: Timestamp;
    updatedAt: Timestamp;
};

type BookTagItemType = {
    id: BookTagId;
    tagId: TagId;
    name: TagName;
    sortOrder: TagSortOrder;
}

/**
 * 書籍更新時の作品の指定の誤り・不変条件の違反
 */
export type BookValidationError = { type: "DUPLICATE_WORK_ID"; id: string }
    | { type: "DUPLICATE_WORK_SORT"; sort: number };

export type BookCreateError = { type: "DUPLICATE_AUTHOR_NAME"; names: string[] }
    | { type: "DUPLICATE_TAG"; names: string[] };

/**
 * 書籍更新の失敗
 * - CONFLICT_BOOK: 画面の表示後に、書籍が他の操作で更新された
 * - WORKS_MISMATCH: 作品の指定が既存の作品と一致しない（画面の表示後に作品が追加・削除された等）
 * - INVALID_WORKS: 作品の指定の誤り・不変条件の違反
 * - DUPLICATE_AUTHOR_NAME: 著者名が重複する
 * - DUPLICATE_TAG: タグが重複する
 */
export type BookUpdateError = { type: "CONFLICT_BOOK" }
    | { type: "WORKS_MISMATCH" }
    | { type: "INVALID_WORKS"; errors: BookValidationError[] }
    | { type: "DUPLICATE_AUTHOR_NAME"; names: string[] }
    | { type: "DUPLICATE_TAG"; names: string[] };

export type BookDeleteError =
    | { type: "CONFLICT_BOOK" };

/**
 * 書籍の復元の失敗
 * - CONFLICT_BOOK: 画面の表示後に、書籍が他の操作で更新された
 */
export type BookRestoreError =
    | { type: "CONFLICT_BOOK" };

/**
 * 作品1件の追加の失敗
 * - DUPLICATE_WORK_TITLE: 削除されていない作品と作品名が重複する
 * - DUPLICATE_DELETED_WORK_TITLE: 削除済みの作品とだけ作品名が重複する（復元するか、別の作品名にする必要がある）
 */
export type BookWorkCreateError = { type: "DUPLICATE_WORK_TITLE"; title: string }
    | { type: "DUPLICATE_DELETED_WORK_TITLE"; title: string };

/**
 * 作品1件の更新の失敗
 * - WORK_NOT_FOUND: 更新対象の作品が書籍に存在しない、または削除済み
 * - CONFLICT_WORK: 画面の表示後に、更新対象の作品が他の操作で更新された
 * - DUPLICATE_WORK_TITLE: 削除されていない他の作品と作品名が重複する
 * - DUPLICATE_DELETED_WORK_TITLE: 削除済みの他の作品とだけ作品名が重複する（復元するか、別の作品名にする必要がある）
 */
export type BookWorkUpdateError = { type: "WORK_NOT_FOUND" }
    | { type: "CONFLICT_WORK" }
    | { type: "DUPLICATE_WORK_TITLE"; title: string }
    | { type: "DUPLICATE_DELETED_WORK_TITLE"; title: string };

/**
 * 作品1件の削除の失敗
 * - WORK_NOT_FOUND: 削除対象の作品が書籍に存在しない、または削除済み
 * - CONFLICT_WORK: 画面の表示後に、削除対象の作品が他の操作で更新された
 * - ALL_WORK_DELETED: 削除すると、書籍に削除されていない作品が1件も残らない
 */
export type BookWorkDeleteError =
    | { type: "CONFLICT_WORK" }
    | { type: "WORK_NOT_FOUND" }
    | { type: "ALL_WORK_DELETED" };

/**
 * 作品1件の復元の失敗
 * - WORK_NOT_FOUND: 復元対象の作品が書籍に存在しない、または削除されていない
 * - CONFLICT_WORK: 画面の表示後に、復元対象の作品が他の操作で更新された
 */
export type BookWorkRestoreError =
    | { type: "CONFLICT_WORK" }
    | { type: "WORK_NOT_FOUND" };

type BookSnapshotType = {
    id: string;
    userId: string;
    title: string;
    publishedDate: string | null;
    readingStatusId: number;
    currentPage: number | null;
    memo: string | null;
    iconId: number;
    deleteFlg: boolean;
    works: WorkSnapshotType[];
    updatedAt: string;
    authors: AuthorSnapshotType[];
    tags: {
        id: string;
        tagId: string;
        name: string;
        sortOrder: number;
    }[];
}

export class BookAggregate {

    private constructor(private readonly _id: BookId,
        private readonly _userId: UserId,
        private _title: BookTitle,
        private _publishedDate: PublishedDate,
        private _readingStatusId: ReadingStatusId,
        private _currentPage: CurrentPage,
        private _memo: BookMemo,
        private _iconId: IconId,
        private _deleteFlg: boolean,
        private _works: WorkEntity[],
        private _updatedAt: Timestamp,
        private _authors: AuthorEntity[],
        private _tags: BookTagItemType[],
    ) { }

    get id() {
        return this._id;
    }

    get title() {
        return this._title;
    }

    /**
     * 新規登録する書籍集約を作成する
     * 書籍タイトルと同名・書籍と同じアイコンの作品を1件、表示順の先頭として自動で作成する（以降は書籍と連動しない）
     *
     * 不変条件（違反した場合は err で返す）:
     * - DUPLICATE_AUTHOR_NAME: 著者名（前後の空白を除去済みの値）が重複しないこと。2件目以降の出現ごとに著者名を返す
     * - DUPLICATE_TAG: タグが重複しないこと（タグ名で比較する。著者名の判定が通った後に判定する）。2件目以降の出現ごとにタグ名を返す
     *
     * 事後条件:
     * - ok の場合: 著者を引数の順に、先頭から 1 始まりの表示順・未削除で作成する（著者ごとに新しい ID を採番する）
     *   書籍タグを引数の順に、先頭から 1 始まりの表示順で作成する（書籍タグごとに新しい ID を採番する）
     * @param params 書籍の登録内容
     * @returns 成功時は読書状況が初期値（未読）の書籍集約、著者名・タグが重複する場合はその内容を持つ Result
     */
    static create(params: CreateBookParamType): Result<BookAggregate, BookCreateError> {

        // 著者名重複チェック
        const duplicateAuthors = BookAggregate.checkAuthorsDuplicate(params.authorNames);
        if (duplicateAuthors.length > 0) {
            return err({ type: "DUPLICATE_AUTHOR_NAME", names: duplicateAuthors });
        }

        // タグ重複チェック
        const duplicateTags = BookAggregate.checkTagsDuplicate(params.tags);
        if (duplicateTags.length > 0) {
            return err({ type: "DUPLICATE_TAG", names: duplicateTags });
        }

        return ok(new BookAggregate(
            BookId.create(),
            params.userId,
            params.title,
            params.publishedDate,
            ReadingStatusId.initial(),
            params.currentPage,
            params.memo,
            params.iconId,
            false,
            [WorkEntity.create({
                title: WorkTitle.initial(params.title),
                sort: WorkSort.first(),
                memo: WorkMemo.of(null),
                iconId: params.iconId,
                updatedAt: params.updatedAt,
            })],
            params.updatedAt,
            params.authorNames.map((authorName, index) => {
                return AuthorEntity.create({
                    name: authorName,
                    sortOrder: AuthorSortOrder.of(index + 1)
                });
            }),
            params.tags.map((tag, index) => {
                return {
                    id: BookTagId.create(),
                    tagId: tag.id,
                    name: tag.name,
                    sortOrder: TagSortOrder.of(index + 1),
                }
            }),
        ));
    }

    /**
     * 書籍更新（書籍情報を置き換え、削除されていない作品の表示順を並び替える。作品の追加・削除・復元と、作品名・メモ・アイコンの変更は行わない）
     * 作品の削除は作品単位の操作で行う（書籍の編集の保存に紛れて、子データごと削除されることを防ぐため。docs/delete-restore/plan.md）
     *
     * 事前条件（満たさない場合は throw）:
     * - 書籍が削除されていないこと
     *
     * 画面の表示時点の書籍の更新日時（params.expectedUpdatedAt）が、自身の更新日時と一致しない場合は CONFLICT_BOOK を err で返す（この場合は以降の判定を行わない）。
     * 作品の更新日時は比較しない（書籍更新は作品の表示順だけを変え、作品単体の更新と変更する項目が重ならないため）。
     *
     * 作品の指定の誤り（違反はすべて収集して INVALID_WORKS の err で返す。この場合は以降の判定を行わない）:
     * - 作品 ID が重複していること
     *
     * 作品の指定が、削除されていない既存の作品と過不足なく一致しない場合（欠けている・既存にない ID が含まれる・削除済みの作品の ID が含まれる）は WORKS_MISMATCH を err で返す。
     * 画面の表示後に作品が変更された場合など、利用者が再読み込みで復帰できるため throw にしない。
     * 削除済みの作品の ID も不一致とするのは、画面の表示後に削除された作品への変更を黙って捨てないため。
     *
     * 不変条件（並び替え後の作品一覧で判定し、違反はすべて収集して INVALID_WORKS の err で返す）:
     * - 表示順を持つ作品同士で表示順が重複しないこと（個別に削除した作品は表示順を持たない。docs/delete-restore/plan.md の U13）
     *
     * 著者の不変条件（作品の判定がすべて通った後に判定する）:
     * - DUPLICATE_AUTHOR_NAME: 著者名（前後の空白を除去済みの値）が重複しないこと。2件目以降の出現ごとに著者名を返す
     *
     * タグの不変条件（著者の判定が通った後に判定する）:
     * - DUPLICATE_TAG: タグが重複しないこと（タグ名で比較する）。2件目以降の出現ごとにタグ名を返す
     *
     * 事後条件:
     * - ok の場合: 自身の書籍情報（更新日時を含む）を引数の内容に置き換え、削除されていない作品の表示順だけを引数の内容に置き換える。
     *   作品の表示順以外の値（作品の更新日時を含む）と、削除済みの作品は変更せずに保持する。
     *   著者は全件を引数の著者に置き換える（引数の順に、先頭から 1 始まりの表示順・未削除で、新しい ID を採番する。空の場合は著者なしにする）
     *   書籍タグは全件を引数のタグで置き換える（引数の順に、先頭から 1 始まりの表示順で、新しい書籍タグ ID を採番する。空の場合はタグなしにする）
     * - err の場合: 自身は変更しない
     * @param params 更新後の書籍情報・更新日時、削除されていない作品の ID と表示順の一覧、著者名の一覧、タグの一覧、画面の表示時点の書籍の更新日時
     * @returns 成功時は ok、排他の失敗・作品の指定の誤り・不一致・不変条件の違反・著者名の重複・タグの重複時はその内容を持つ Result
     * @throws 事前条件を満たさない場合
     */
    update(params: UpdateBookParamType): Result<void, BookUpdateError> {
        if (this._deleteFlg) {
            throw new Error(`既に削除済みの書籍です。`);
        }

        // 書籍の排他チェック
        if (!this._updatedAt.equals(params.expectedUpdatedAt)) {
            return err({ type: "CONFLICT_BOOK" });
        }

        const works = this.replaceWorks(params.works);
        if (works.isErr()) {
            return err(works.error);
        }

        // 著者名重複チェック
        const duplicateAuthors = BookAggregate.checkAuthorsDuplicate(params.authorNames);
        if (duplicateAuthors.length > 0) {
            return err({ type: "DUPLICATE_AUTHOR_NAME", names: duplicateAuthors });
        }

        // タグ重複チェック
        const duplicateTags = BookAggregate.checkTagsDuplicate(params.tags);
        if (duplicateTags.length > 0) {
            return err({ type: "DUPLICATE_TAG", names: duplicateTags });
        }

        this._title = params.title;
        this._publishedDate = params.publishedDate;
        this._readingStatusId = params.readingStatus;
        this._currentPage = params.currentPage;
        this._memo = params.memo;
        this._iconId = params.iconId;
        this._works = works.value;
        this._updatedAt = params.updatedAt;
        this._authors = params.authorNames.map((authorName, index) => {
            return AuthorEntity.create({
                name: authorName,
                sortOrder: AuthorSortOrder.of(index + 1)
            });
        });
        this._tags = params.tags.map((tag, index) => {
            return {
                id: BookTagId.create(),
                tagId: tag.id,
                name: tag.name,
                sortOrder: TagSortOrder.of(index + 1),
            }
        });

        return ok(undefined);
    }

    /**
     * 作品の表示順の指定を検証し、並び替え後の作品エンティティを作成する
     * err の条件は update を参照
     * @param works 削除されていない作品の ID と、並び替え後の表示順の一覧
     * @returns 成功時は並び替え後の作品エンティティ（削除済みの作品を含む）、作品の指定の誤り・不一致・不変条件の違反時はその内容を持つ Result
     */
    private replaceWorks(works: UpdateWorkSortParamType[]): Result<WorkEntity[], BookUpdateError> {
        // 不一致の判定は作品 ID の重複がないことを前提とするため、先に判定する
        const specErrors = this.collectWorkSpecErrors(works);
        if (specErrors.length > 0) {
            return err({ type: "INVALID_WORKS", errors: specErrors });
        }

        // 作品の存在チェック
        if (!this.matchesExistingWorks(works)) {
            return err({ type: "WORKS_MISMATCH" });
        }

        // 既存の作品 ID は matchesExistingWorks で、削除されていない作品と一致することを確認済み
        const currentWorks = new Map(this._works.map((work) => [work.id.value, work]));
        const newWorks = works.map((work) => {
            const current = currentWorks.get(work.id.value);
            if (!current) {
                throw new Error(`作品の照合に失敗しました。${work.id.value}`);
            }

            return WorkEntity.reconstruct({
                id: work.id,
                title: current.title,
                sort: work.sort,
                memo: current.memo,
                iconId: current.iconId,
                deleteFlg: false,
                updatedAt: current.updatedAt,
            });
        });

        // 削除済みの作品は、そのまま保持する
        newWorks.push(...this._works.filter((work) => work.deleteFlg));

        const errors = this.collectWorkErrors(newWorks);
        if (errors.length > 0) {
            return err({ type: "INVALID_WORKS", errors });
        }

        return ok(newWorks);
    }

    /**
     * 著者名の重複を検出する（著者名は前後の空白を除去済みの値で比較する）
     * @param authorNames 著者名の一覧（入力順）
     * @returns 重複していた著者名の一覧（2件目以降の出現ごとに1件。重複がなければ空配列）
     */
    private static checkAuthorsDuplicate(authorNames: AuthorName[]): string[] {
        const duplicateNameSet = new Set<string>();
        const duplicateNameList: string[] = [];
        for (const authorName of authorNames) {
            const value = authorName.value;
            if (duplicateNameSet.has(value)) {
                duplicateNameList.push(value);
                continue;
            }
            duplicateNameSet.add(value);
        }

        return duplicateNameList;
    }

    /**
     * タグの重複を検出する（タグ名で比較する）
     * ユーザーのタグはタグ名が一意のため、タグ名の重複は同じタグの重複と一致する
     * @param tags タグの一覧（入力順）
     * @returns 重複していたタグ名の一覧（2件目以降の出現ごとに1件。重複がなければ空配列）
     */
    private static checkTagsDuplicate(tags: TagEntity[]): string[] {
        const duplicateNameSet = new Set<string>();
        const duplicateNameList: string[] = [];
        for (const tag of tags) {
            const tagName = tag.name.value;
            if (duplicateNameSet.has(tagName)) {
                duplicateNameList.push(tagName);
                continue;
            }
            duplicateNameSet.add(tagName);
        }

        return duplicateNameList;
    }

    /**
     * 永続化済みの値から書籍集約を復元する
     * @param params 書籍と、書籍に収録された作品の値
     * @returns 渡した値をそのまま保持する書籍集約
     */
    static reconstruct(params: BookAggregateReconstructParamType): BookAggregate {
        return new BookAggregate(
            params.id,
            params.userId,
            params.title,
            params.publishedDate,
            params.readingStatusId,
            params.currentPage,
            params.memo,
            params.iconId,
            params.deleteFlg,
            params.works,
            params.updatedAt,
            params.authors,
            params.tags,
        );
    }

    /**
     * 作品の指定の誤り（作品 ID の重複）をすべて収集する
     * @param works 更新後の作品一覧
     * @returns 誤りの一覧（誤りがなければ空配列）
     */
    private collectWorkSpecErrors(works: UpdateWorkSortParamType[]): BookValidationError[] {
        const errors: BookValidationError[] = [];

        // 作品ID重複チェック
        for (const id of this.findDuplicates(works.map((work) => work.id.value))) {
            errors.push({ type: "DUPLICATE_WORK_ID", id });
        }

        return errors;
    }

    /**
     * 引数の作品 ID が、削除されていない既存の作品 ID と過不足なく一致するか判定する（重複がないことが前提）
     * 削除済みの作品の ID が含まれる場合は一致しない
     * @param works 更新後の作品一覧
     * @returns 一致する場合は true
     */
    private matchesExistingWorks(works: UpdateWorkSortParamType[]): boolean {
        const existingIds = new Set(this._works.flatMap((work) => !work.deleteFlg ? [work.id.value] : []));
        const paramIds = works.map((work) => work.id.value);

        return paramIds.length === existingIds.size
            && paramIds.every((id) => existingIds.has(id));
    }

    /**
     * 並び替え後の作品一覧について、不変条件の違反をすべて収集する
     * 作品名の重複は判定しない（書籍更新では作品名を変更しないため）
     * @param works 並び替え後の作品一覧（削除済みの作品を含む）
     * @returns 違反一覧（違反がなければ空配列）
     */
    private collectWorkErrors(works: WorkEntity[]): BookValidationError[] {
        const errors: BookValidationError[] = [];

        // 並び順重複チェック
        for (const sort of this.findDuplicates(works.flatMap((work) => work.sort.value !== null ? [work.sort.value] : []))) {
            errors.push({ type: "DUPLICATE_WORK_SORT", sort });
        }

        return errors;
    }

    /**
     * 重複している値を列挙する（重複値ごとに1件）
     * @param values 検査対象の値一覧
     * @returns 重複していた値の一覧
     */
    private findDuplicates<V>(values: V[]): V[] {
        const seen = new Set<V>();
        const duplicated = new Set<V>();

        values.forEach((value) => {
            if (seen.has(value)) {
                duplicated.add(value);
            }
            else {
                seen.add(value);
            }
        });

        return [...duplicated];
    }

    /**
     * スナップショットを作成
     * @returns 書籍と、書籍に収録された作品の値
     */
    toSnapshot(): BookSnapshotType {
        return {
            id: this._id.value,
            userId: this._userId.value,
            title: this._title.value,
            publishedDate: this._publishedDate.value,
            readingStatusId: this._readingStatusId.value,
            currentPage: this._currentPage.value,
            memo: this._memo.value,
            iconId: this._iconId.value,
            deleteFlg: this._deleteFlg,
            works: this._works.map((work) => work.toSnapshot()),
            updatedAt: this._updatedAt.value,
            authors: this._authors.map((author) => author.toSnapshot()),
            tags: this._tags.map((tag) => {
                return {
                    id: tag.id.value,
                    tagId: tag.tagId.value,
                    name: tag.name.value,
                    sortOrder: tag.sortOrder.value,
                }
            }),
        };
    }

    /**
     * 書籍削除（自身を削除済みにする）
     *
     * 事前条件（満たさない場合は throw）:
     * - 書籍が削除されていないこと
     *
     * 画面の表示時点の書籍の更新日時（params.expectedUpdatedAt）が、自身の更新日時と一致しない場合は CONFLICT_BOOK を err で返す。
     *
     * 事後条件:
     * - ok の場合: 自身を削除済みにし、更新日時を params.updatedAt にする（作品は変更しない）
     * - err の場合: 自身は変更しない
     * @param params 削除後の更新日時、画面の表示時点の書籍の更新日時
     * @returns 成功時は ok、排他の失敗時は CONFLICT_BOOK
     * @throws 事前条件を満たさない場合
     */
    delete(params: DeleteBookParamType): Result<undefined, BookDeleteError> {
        if (this._deleteFlg) {
            throw new Error(`既に削除済みの書籍です。`);
        }
        if (!this._updatedAt.equals(params.expectedUpdatedAt)) {
            return err({ type: "CONFLICT_BOOK" });
        }

        this._deleteFlg = true;
        this._updatedAt = params.updatedAt;
        return ok(undefined);
    }

    /**
     * 書籍復元（自身と、収録された作品の削除済みを解除する）
     *
     * 事前条件（満たさない場合は throw。自身は変更しない）:
     * - 書籍が削除済みであること
     * - 作品がすべて削除済みであること（書籍の削除で作品も削除するため。docs/delete-restore/plan.md の U10・U14）
     *
     * 画面の表示時点の書籍の更新日時（params.expectedUpdatedAt）が、自身の更新日時と一致しない場合は CONFLICT_BOOK を err で返す。
     *
     * 事後条件:
     * - ok の場合:
     *   - 自身の削除済みを解除し、更新日時を params.updatedAt にする
     *   - 作品をすべて復元し、更新日時を params.updatedAt にする
     *   - 表示順を持つ作品（書籍ごと削除したもの）は、表示順を変えない（U13）
     *   - 表示順を持たない作品（個別に削除していたもの）は、ID 順（作成順）に、表示順の最大値+1 から順に末尾に付ける（U13）
     * - err の場合: 自身は変更しない
     * @param params 復元後の更新日時、画面の表示時点の書籍の更新日時
     * @returns 成功時は ok、排他の失敗時は CONFLICT_BOOK
     * @throws 事前条件を満たさない場合
     */
    restore(params: RestoreBookParamType): Result<undefined, BookRestoreError> {
        if (!this._deleteFlg) {
            throw new Error(`削除されていない書籍です。`);
        }
        const notDeletedWork = this._works.find((work) => !work.deleteFlg);
        if (notDeletedWork) {
            throw new Error(`削除されていない作品が含まれています。workId:${notDeletedWork.id.value}`);
        }
        if (!this._updatedAt.equals(params.expectedUpdatedAt)) {
            return err({ type: "CONFLICT_BOOK" });
        }

        // 表示順を持つ作品（書籍ごと削除したもの）は、そのままの表示順で戻す
        this._works
            .filter((work) => work.sort.value !== null)
            .forEach((work) => {
                work.restore({ nextSort: work.sort, updatedAt: params.updatedAt });
            });

        // 表示順を持たない作品（個別に削除していたもの）は、ID 順（作成順）で末尾に付ける
        // 1件ずつ復元するため、nextSortOrder は直前に復元した作品の次の値になる
        this._works
            .filter((work) => work.sort.value === null)
            .sort((a, b) => BookAggregate.compareWorkId(a, b))
            .forEach((work) => {
                work.restore({ nextSort: this.nextSortOrder(), updatedAt: params.updatedAt });
            });

        this._deleteFlg = false;
        this._updatedAt = params.updatedAt;
        return ok(undefined);
    }

    /**
     * 作品を ID の昇順（ULID のため作成順）に並べるための比較
     * @param a 比較する作品
     * @param b 比較する作品
     * @returns a が先なら負、b が先なら正、同じ ID なら 0
     */
    private static compareWorkId(a: WorkEntity, b: WorkEntity): number {
        if (a.id.value === b.id.value) {
            return 0;
        }

        return a.id.value < b.id.value ? -1 : 1;
    }

    /**
     * 作品1件の追加（新しい ID を採番し、表示順の末尾に追加する）
     *
     * 事前条件（満たさない場合は throw）:
     * - 書籍が削除されていないこと
     *
     * err の条件（上から順に判定し、該当した時点で返す）:
     * - DUPLICATE_WORK_TITLE: 削除されていない作品と作品名が重複すること（削除済みの作品とも重複する場合を含む）
     * - DUPLICATE_DELETED_WORK_TITLE: 削除済みの作品とだけ作品名が重複すること
     *
     * 事後条件:
     * - ok の場合: 引数の作品名・メモ・アイコン・更新日時を持ち、表示順を削除されていない作品の最大値+1（末尾）にした、削除されていない作品を自身に追加する
     *   （既存の作品・書籍情報（更新日時を含む）は変更しない）
     * - err の場合: 自身は変更しない
     * @param params 追加する作品の作品名・メモ・アイコン・更新日時
     * @returns 成功時は追加した作品、作品名が重複する場合はその内容を持つ Result
     * @throws 事前条件を満たさない場合
     */
    createWork(params: CreateSingleWorkParamType): Result<WorkEntity, BookWorkCreateError> {
        if (this._deleteFlg) {
            throw new Error(`既に削除済みの書籍です。`);
        }

        // 作品名重複チェック（削除済みの作品も対象にする。復元したときに重複させないため）
        const title = params.title.value;
        const duplicates = this._works.filter((work) => {
            return work.title.value === title;
        });

        if (duplicates.some((work) => !work.deleteFlg)) {
            return err({ type: "DUPLICATE_WORK_TITLE", title: title });
        }
        if (duplicates.length > 0) {
            return err({ type: "DUPLICATE_DELETED_WORK_TITLE", title: title });
        }

        const nextSort = this.nextSortOrder();
        const work = WorkEntity.create({
            title: params.title,
            sort: nextSort,
            memo: params.memo,
            iconId: params.iconId,
            updatedAt: params.updatedAt,
        });

        this._works.push(work);

        return ok(work);
    }

    /**
     * 作品1件の更新（作品名・メモ・アイコンを置き換える。表示順・削除フラグと他の作品は変更しない）
     *
     * 事前条件（満たさない場合は throw）:
     * - 書籍が削除されていないこと
     *
     * err の条件（上から順に判定し、該当した時点で返す）:
     * - WORK_NOT_FOUND: 更新対象の作品が書籍に存在しない、または削除済みであること
     * - CONFLICT_WORK: 画面の表示時点の作品の更新日時（param.expectedUpdatedAt）が、更新対象の作品の更新日時と一致しないこと
     *   （作品名の重複より先に判定する。画面の表示後に変わった古い内容をもとに、重複のエラーを返さないため）
     * - DUPLICATE_WORK_TITLE: 削除されていない他の作品と作品名が重複すること（削除済みの作品とも重複する場合を含む）
     * - DUPLICATE_DELETED_WORK_TITLE: 削除済みの他の作品とだけ作品名が重複すること
     *
     * 事後条件:
     * - ok の場合: 自身の作品のうち、更新対象の作品の作品名・メモ・アイコン・更新日時だけを引数の内容に置き換える（書籍の更新日時は変更しない）
     * - err の場合: 自身は変更しない
     * @param param 更新対象の作品 ID、更新後の作品情報・更新日時、画面の表示時点の作品の更新日時
     * @returns 成功時は更新後の作品、作品が見つからない・排他の失敗・作品名が重複する場合はその内容を持つ Result
     * @throws 事前条件を満たさない場合
     */
    updateWork(params: UpdateSingleWorkParamType): Result<WorkEntity, BookWorkUpdateError> {
        if (this._deleteFlg) {
            throw new Error(`既に削除済みの書籍です。`);
        }

        const target = this._works.find((work) => {
            return work.id.value === params.id.value && !work.deleteFlg;
        });

        if (!target) {
            return err({ type: "WORK_NOT_FOUND" });
        }

        const updated = target.update({
            title: params.title,
            memo: params.memo,
            iconId: params.iconId,
            expectedUpdatedAt: params.expectedUpdatedAt,
            updatedAt: params.updatedAt,
        });
        if (updated.isErr()) {
            return err(updated.error);
        }

        // 作品名重複チェック（削除済みの作品も対象にする。復元したときに重複させないため）
        const duplicates = this._works.filter((work) => {
            return work.id.value !== target.id.value && work.title.value === params.title.value;
        });

        if (duplicates.some((work) => !work.deleteFlg)) {
            return err({ type: "DUPLICATE_WORK_TITLE", title: params.title.value });
        }
        if (duplicates.length > 0) {
            return err({ type: "DUPLICATE_DELETED_WORK_TITLE", title: params.title.value });
        }

        this._works = this._works.map((work) => {
            return work.id.value === target.id.value ? updated.value : work;
        });

        return ok(updated.value);
    }

    /**
     * 作品1件の削除（対象の作品を削除済みにし、表示順を持たない状態にする）
     *
     * 事前条件（満たさない場合は throw）:
     * - 書籍が削除されていないこと
     *
     * err の条件（上から順に判定し、該当した時点で返す）:
     * - WORK_NOT_FOUND: 削除対象の作品が書籍に存在しない、または削除済みであること
     * - CONFLICT_WORK: 画面の表示時点の作品の更新日時（params.expectedUpdatedAt）が、削除対象の作品の更新日時と一致しないこと
     *   （最後の1作品の判定より先に判定する。画面の表示後に変わった古い内容をもとに、他のエラーを返さないため）
     * - ALL_WORK_DELETED: 削除対象の作品の他に、削除されていない作品がないこと（書籍には削除されていない作品が1件以上必要なため）
     *
     * 事後条件:
     * - ok の場合: 自身の作品のうち、削除対象の作品だけを削除済み・表示順なしにし、更新日時を params.updatedAt に置き換える（作品の他の値・他の作品・書籍情報（更新日時を含む）は変更しない）
     * - err の場合: 自身は変更しない
     * @param params 削除対象の作品 ID、画面の表示時点の作品の更新日時、削除後の作品の更新日時
     * @returns 成功時は削除後の作品、作品が見つからない・排他の失敗・最後の1作品の場合はその内容を持つ Result
     * @throws 事前条件を満たさない場合
     */
    deleteWork(params: DeleteWorkParamType): Result<WorkEntity, BookWorkDeleteError> {
        if (this._deleteFlg) {
            throw new Error(`既に削除済みの書籍です。`);
        }

        const workId = params.id;
        const targetWork = this._works.find((work) => work.id.value === workId.value && !work.deleteFlg);
        if (!targetWork) {
            return err({ type: "WORK_NOT_FOUND" });
        }

        if (!targetWork.updatedAt.equals(params.expectedUpdatedAt)) {
            return err({ type: "CONFLICT_WORK" });
        }

        if (this._works.filter((work) => !work.deleteFlg && work.id.value !== workId.value).length === 0) {
            return err({ type: "ALL_WORK_DELETED" });
        }

        targetWork.delete(params.updatedAt);

        return ok(targetWork);
    }

    /**
     * 作品1件の復元（対象の作品の削除済みを解除し、表示順の末尾に戻す）
     *
     * 事前条件（満たさない場合は throw）:
     * - 書籍が削除されていないこと
     *
     * err の条件（上から順に判定し、該当した時点で返す）:
     * - WORK_NOT_FOUND: 復元対象の作品が書籍に存在しない、または削除されていないこと
     * - CONFLICT_WORK: 画面の表示時点の作品の更新日時（params.expectedUpdatedAt）が、復元対象の作品の更新日時と一致しないこと
     *
     * 作品名の重複は判定しない（削除済みを含めて作品名は重複しないため。docs/delete-restore/plan.md の U11・P10）。
     *
     * 事後条件:
     * - ok の場合: 自身の作品のうち、復元対象の作品だけを削除されていない状態にし、表示順を削除されていない作品の最大値+1（なければ先頭）、
     *   更新日時を params.updatedAt にする（docs/delete-restore/plan.md の U13。作品の他の値・他の作品・書籍情報（更新日時を含む）は変更しない）
     * - err の場合: 自身は変更しない
     * @param params 復元対象の作品 ID、画面の表示時点の作品の更新日時、復元後の作品の更新日時
     * @returns 成功時は復元後の作品、作品が見つからない・排他の失敗時はその内容を持つ Result
     * @throws 事前条件を満たさない場合
     */
    restoreWork(params: RestoreWorkParamType): Result<WorkEntity, BookWorkRestoreError> {
        if (this._deleteFlg) {
            throw new Error(`既に削除済みの書籍です。`);
        }

        const workId = params.id;
        const targetWork = this._works.find((work) => work.id.value === workId.value && work.deleteFlg);
        if (!targetWork) {
            return err({ type: "WORK_NOT_FOUND" });
        }

        if (!targetWork.updatedAt.equals(params.expectedUpdatedAt)) {
            return err({ type: "CONFLICT_WORK" });
        }

        const nextSort = this.nextSortOrder();
        targetWork.restore({ nextSort, updatedAt: params.updatedAt });

        return ok(targetWork);
    }

    /**
     * 末尾に置く作品の表示順を採番する
     * @returns 削除されていない作品の表示順の最大値+1（なければ先頭）
     */
    private nextSortOrder(): WorkSort {
        const maxSort = this._works
            .filter((work) => !work.deleteFlg)
            .reduce((max, work) => Math.max(max, work.sort.value ?? WorkSort.FIRST - 1), WorkSort.FIRST - 1);

        return WorkSort.of(maxSort + 1);
    }
}