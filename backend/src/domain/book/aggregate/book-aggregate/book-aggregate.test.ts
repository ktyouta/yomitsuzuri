import { describe, it, expect } from "vitest";
import { BookAggregate } from "..";
import { AuthorEntity, TagEntity, WorkEntity } from "../../entity";
import { AuthorId, AuthorName, AuthorSortOrder, BookId, BookMemo, BookTagId, BookTitle, CurrentPage, IconId, PublishedDate, ReadingStatusId, TagId, TagName, TagSortOrder, WorkId, WorkMemo, WorkSort, WorkTitle } from "../../value-object";
import { Timestamp, UserId } from "../../../shared";

const USER_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
const BOOK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAW";
const WORK_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FAX";
const WORK_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FAY";
const WORK_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FAZ";
const AUTHOR_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FB0";
const TAG_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FB1";
const TAG_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FB2";
const BOOK_TAG_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FB3";
const BOOK_TAG_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FB4";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

/** 書籍の取得時点の更新日時 */
const BOOK_UPDATED_AT = "2026-01-01T00:00:00.000Z";
/** 作品の取得時点の更新日時（書籍と区別するため別の値にする） */
const WORK_UPDATED_AT = "2025-12-01T00:00:00.000Z";
/** 更新後の更新日時 */
const NEW_UPDATED_AT = "2026-01-02T00:00:00.000Z";
/** 取得時点と一致しない、画面の表示時点の更新日時 */
const STALE_UPDATED_AT = "2025-11-01T00:00:00.000Z";

/** 永続化済みの作品 */
function work(id: string, title: string, sort: number | null, deleteFlg = false) {
  return WorkEntity.reconstruct({
    id: WorkId.of(id),
    title: WorkTitle.of(title),
    sort: WorkSort.of(sort),
    memo: WorkMemo.of(null),
    iconId: IconId.of(1),
    deleteFlg,
    updatedAt: Timestamp.of(WORK_UPDATED_AT),
  });
}

/** work() で作成した作品のスナップショット */
function workSnapshot(id: string, title: string, sort: number | null, deleteFlg = false) {
  return { id, title, sort, memo: null, iconId: 1, deleteFlg, updatedAt: WORK_UPDATED_AT };
}

/** 著者名の一覧（値は制約を満たすこと） */
function authorNames(...names: string[]) {
  return names.map((name) => AuthorName.of(name));
}

/** 永続化済みのタグ */
function tag(id: string, name: string) {
  return TagEntity.reconstruct({ id: TagId.of(id), name: TagName.of(name) });
}

/** 作品1（未削除）・作品2（未削除）を持つ書籍集約 */
function createBook(deleteFlg = false): BookAggregate {
  return BookAggregate.reconstruct({
    id: BookId.of(BOOK_ID),
    userId: UserId.of(USER_ID),
    title: BookTitle.of("短編集"),
    publishedDate: PublishedDate.of(null),
    readingStatusId: ReadingStatusId.of(1),
    currentPage: CurrentPage.of(null),
    memo: BookMemo.of(null),
    iconId: IconId.of(1),
    deleteFlg,
    works: [
      work(WORK_ID_1, "作品1", 1),
      work(WORK_ID_2, "作品2", 2),
    ],
    updatedAt: Timestamp.of(BOOK_UPDATED_AT),
    authors: [],
    tags: [],
  });
}

/** 作品1（未削除）・作品2（未削除）・作品3（個別に削除済み）を持つ書籍集約 */
function createBookWithDeletedWork(): BookAggregate {
  return BookAggregate.reconstruct({
    id: BookId.of(BOOK_ID),
    userId: UserId.of(USER_ID),
    title: BookTitle.of("短編集"),
    publishedDate: PublishedDate.of(null),
    readingStatusId: ReadingStatusId.of(1),
    currentPage: CurrentPage.of(null),
    memo: BookMemo.of(null),
    iconId: IconId.of(1),
    deleteFlg: false,
    works: [
      work(WORK_ID_1, "作品1", 1),
      work(WORK_ID_2, "作品2", 2),
      work(WORK_ID_3, "作品3", null, true),
    ],
    updatedAt: Timestamp.of(BOOK_UPDATED_AT),
    authors: [],
    tags: [],
  });
}

describe("BookAggregate", () => {
  it("create で作成した集約のスナップショットが、渡した値と初期値を返すこと（自動作成する作品は書籍のタイトル・アイコン・更新日時を引き継ぐ）", () => {
    const book = BookAggregate.create({
      userId: UserId.of(USER_ID),
      title: BookTitle.of("容疑者Xの献身"),
      publishedDate: PublishedDate.of("2005-08"),
      currentPage: CurrentPage.of(120),
      memo: BookMemo.of("メモ"),
      iconId: IconId.of(2),
      updatedAt: Timestamp.of(NEW_UPDATED_AT),
      authorNames: [],
      tags: [],
    })._unsafeUnwrap();

    const snapshot = book.toSnapshot();

    expect(snapshot).toEqual({
      id: expect.stringMatching(ULID_PATTERN),
      userId: USER_ID,
      title: "容疑者Xの献身",
      publishedDate: "2005-08",
      readingStatusId: 1,
      currentPage: 120,
      memo: "メモ",
      iconId: 2,
      deleteFlg: false,
      works: [
        {
          id: expect.stringMatching(ULID_PATTERN),
          title: "容疑者Xの献身",
          sort: 1,
          memo: null,
          iconId: 2,
          deleteFlg: false,
          updatedAt: NEW_UPDATED_AT,
        },
      ],
      updatedAt: NEW_UPDATED_AT,
      authors: [],
      tags: [],
    });
  });

  it("未入力の項目はスナップショットで null になること", () => {
    const book = BookAggregate.create({
      userId: UserId.of(USER_ID),
      title: BookTitle.of("容疑者Xの献身"),
      publishedDate: PublishedDate.of(null),
      currentPage: CurrentPage.of(null),
      memo: BookMemo.of(null),
      iconId: IconId.of(1),
      updatedAt: Timestamp.of(NEW_UPDATED_AT),
      authorNames: [],
      tags: [],
    })._unsafeUnwrap();

    const snapshot = book.toSnapshot();

    expect(snapshot.publishedDate).toBeNull();
    expect(snapshot.currentPage).toBeNull();
    expect(snapshot.memo).toBeNull();
  });

  it("書籍IDと自動作成する作品のIDが異なること", () => {
    const book = BookAggregate.create({
      userId: UserId.of(USER_ID),
      title: BookTitle.of("容疑者Xの献身"),
      publishedDate: PublishedDate.of(null),
      currentPage: CurrentPage.of(null),
      memo: BookMemo.of(null),
      iconId: IconId.of(1),
      updatedAt: Timestamp.of(NEW_UPDATED_AT),
      authorNames: [],
      tags: [],
    })._unsafeUnwrap();

    const snapshot = book.toSnapshot();

    expect(snapshot.works[0]?.id).not.toBe(snapshot.id);
  });

  describe("create の著者", () => {
    /** 著者名だけを指定する書籍の登録内容 */
    function createParam(names: AuthorName[]) {
      return {
        userId: UserId.of(USER_ID),
        title: BookTitle.of("容疑者Xの献身"),
        publishedDate: PublishedDate.of(null),
        currentPage: CurrentPage.of(null),
        memo: BookMemo.of(null),
        iconId: IconId.of(1),
        updatedAt: Timestamp.of(NEW_UPDATED_AT),
        authorNames: names,
        tags: [],
      };
    }

    it("著者を入力順に、先頭から 1 始まりの表示順・未削除で作成すること（著者ごとに別の ID を採番する）", () => {
      const book = BookAggregate.create(createParam(authorNames("東野圭吾", "湊かなえ")))._unsafeUnwrap();

      const authors = book.toSnapshot().authors;

      expect(authors).toEqual([
        { id: expect.stringMatching(ULID_PATTERN), name: "東野圭吾", sortOrder: 1, deleteFlg: false },
        { id: expect.stringMatching(ULID_PATTERN), name: "湊かなえ", sortOrder: 2, deleteFlg: false },
      ]);
      expect(authors[0]?.id).not.toBe(authors[1]?.id);
    });

    it("著者名が重複する場合は DUPLICATE_AUTHOR_NAME で、2件目以降の出現ごとに著者名を返すこと", () => {
      const result = BookAggregate.create(createParam(authorNames("東野圭吾", "湊かなえ", "東野圭吾", "東野圭吾")));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_AUTHOR_NAME", names: ["東野圭吾", "東野圭吾"] });
    });

    it("前後の空白だけが異なる著者名も重複として扱うこと", () => {
      const result = BookAggregate.create(createParam([
        AuthorName.create("東野圭吾")._unsafeUnwrap(),
        AuthorName.create(" 東野圭吾　")._unsafeUnwrap(),
      ]));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_AUTHOR_NAME", names: ["東野圭吾"] });
    });
  });

  describe("create のタグ", () => {
    /** タグだけを指定する書籍の登録内容 */
    function createParam(tags: TagEntity[], names: AuthorName[] = []) {
      return {
        userId: UserId.of(USER_ID),
        title: BookTitle.of("容疑者Xの献身"),
        publishedDate: PublishedDate.of(null),
        currentPage: CurrentPage.of(null),
        memo: BookMemo.of(null),
        iconId: IconId.of(1),
        updatedAt: Timestamp.of(NEW_UPDATED_AT),
        authorNames: names,
        tags,
      };
    }

    it("書籍タグを入力順に、先頭から 1 始まりの表示順で作成すること（書籍タグごとに別の ID を採番する）", () => {
      const book = BookAggregate.create(createParam([tag(TAG_ID_2, "トリック"), tag(TAG_ID_1, "名探偵")]))._unsafeUnwrap();

      const tags = book.toSnapshot().tags;

      expect(tags).toEqual([
        { id: expect.stringMatching(ULID_PATTERN), tagId: TAG_ID_2, name: "トリック", sortOrder: 1 },
        { id: expect.stringMatching(ULID_PATTERN), tagId: TAG_ID_1, name: "名探偵", sortOrder: 2 },
      ]);
      expect(tags[0]?.id).not.toBe(tags[1]?.id);
    });

    it("タグが重複する場合は DUPLICATE_TAG で、2件目以降の出現ごとにタグ名を返すこと", () => {
      const result = BookAggregate.create(createParam([
        tag(TAG_ID_1, "名探偵"),
        tag(TAG_ID_2, "トリック"),
        tag(TAG_ID_1, "名探偵"),
        tag(TAG_ID_1, "名探偵"),
      ]));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TAG", names: ["名探偵", "名探偵"] });
    });

    it("著者名とタグが両方重複する場合は、DUPLICATE_AUTHOR_NAME を優先すること", () => {
      const result = BookAggregate.create(createParam(
        [tag(TAG_ID_1, "名探偵"), tag(TAG_ID_1, "名探偵")],
        authorNames("東野圭吾", "東野圭吾"),
      ));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_AUTHOR_NAME", names: ["東野圭吾"] });
    });
  });

  it("reconstruct で復元した書籍タグを、スナップショットでそのまま返すこと", () => {
    const book = BookAggregate.reconstruct({
      id: BookId.of(BOOK_ID),
      userId: UserId.of(USER_ID),
      title: BookTitle.of("短編集"),
      publishedDate: PublishedDate.of(null),
      readingStatusId: ReadingStatusId.of(1),
      currentPage: CurrentPage.of(null),
      memo: BookMemo.of(null),
      iconId: IconId.of(1),
      deleteFlg: false,
      works: [work(WORK_ID_1, "作品1", 1)],
      updatedAt: Timestamp.of(BOOK_UPDATED_AT),
      authors: [],
      tags: [
        { id: BookTagId.of(BOOK_TAG_ID_1), tagId: TagId.of(TAG_ID_1), name: TagName.of("名探偵"), sortOrder: TagSortOrder.of(1) },
        { id: BookTagId.of(BOOK_TAG_ID_2), tagId: TagId.of(TAG_ID_2), name: TagName.of("トリック"), sortOrder: TagSortOrder.of(2) },
      ],
    });

    expect(book.toSnapshot().tags).toEqual([
      { id: BOOK_TAG_ID_1, tagId: TAG_ID_1, name: "名探偵", sortOrder: 1 },
      { id: BOOK_TAG_ID_2, tagId: TAG_ID_2, name: "トリック", sortOrder: 2 },
    ]);
  });

  it("reconstruct で復元した集約のスナップショットが、渡した値をそのまま返すこと", () => {
    const book = BookAggregate.reconstruct({
      id: BookId.of(BOOK_ID),
      userId: UserId.of(USER_ID),
      title: BookTitle.of("短編集"),
      publishedDate: PublishedDate.of("2005-08"),
      readingStatusId: ReadingStatusId.of(2),
      currentPage: CurrentPage.of(120),
      memo: BookMemo.of("メモ"),
      iconId: IconId.of(2),
      deleteFlg: true,
      works: [
        WorkEntity.reconstruct({ id: WorkId.of(WORK_ID_1), title: WorkTitle.of("作品1"), sort: WorkSort.of(1), memo: WorkMemo.of("作品メモ"), iconId: IconId.of(4), deleteFlg: false, updatedAt: Timestamp.of(WORK_UPDATED_AT) }),
        WorkEntity.reconstruct({ id: WorkId.of(WORK_ID_2), title: WorkTitle.of("作品2"), sort: WorkSort.of(2), memo: WorkMemo.of(null), iconId: IconId.of(5), deleteFlg: true, updatedAt: Timestamp.of(WORK_UPDATED_AT) }),
      ],
      updatedAt: Timestamp.of(BOOK_UPDATED_AT),
      authors: [],
      tags: [],
    });

    const snapshot = book.toSnapshot();

    expect(snapshot).toEqual({
      id: BOOK_ID,
      userId: USER_ID,
      title: "短編集",
      publishedDate: "2005-08",
      readingStatusId: 2,
      currentPage: 120,
      memo: "メモ",
      iconId: 2,
      deleteFlg: true,
      works: [
        { id: WORK_ID_1, title: "作品1", sort: 1, memo: "作品メモ", iconId: 4, deleteFlg: false, updatedAt: WORK_UPDATED_AT },
        { id: WORK_ID_2, title: "作品2", sort: 2, memo: null, iconId: 5, deleteFlg: true, updatedAt: WORK_UPDATED_AT },
      ],
      updatedAt: BOOK_UPDATED_AT,
      authors: [],
      tags: [],
    });
  });

  describe("delete", () => {
    it("自身を削除済みにし、更新日時を置き換えること（作品は変更しない）", () => {
      const book = createBook();
      const before = book.toSnapshot();

      const result = book.delete({ updatedAt: Timestamp.of(NEW_UPDATED_AT), expectedUpdatedAt: Timestamp.of(BOOK_UPDATED_AT) });

      expect(result.isOk()).toBe(true);
      expect(book.toSnapshot()).toEqual({ ...before, deleteFlg: true, updatedAt: NEW_UPDATED_AT });
    });

    it("画面の表示時点の更新日時が一致しない場合は CONFLICT_BOOK を返し、自身を変更しないこと", () => {
      const book = createBook();
      const before = book.toSnapshot();

      const result = book.delete({ updatedAt: Timestamp.of(NEW_UPDATED_AT), expectedUpdatedAt: Timestamp.of(STALE_UPDATED_AT) });

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_BOOK" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("既に削除済みの場合は throw すること", () => {
      const book = createBook(true);

      expect(() => book.delete({ updatedAt: Timestamp.of(NEW_UPDATED_AT), expectedUpdatedAt: Timestamp.of(BOOK_UPDATED_AT) })).toThrow();
    });
  });

  describe("restore", () => {
    /** 削除済みの書籍集約（作品はすべて削除済み） */
    function createDeletedBook(works: WorkEntity[]): BookAggregate {
      return BookAggregate.reconstruct({
        id: BookId.of(BOOK_ID),
        userId: UserId.of(USER_ID),
        title: BookTitle.of("短編集"),
        publishedDate: PublishedDate.of(null),
        readingStatusId: ReadingStatusId.of(1),
        currentPage: CurrentPage.of(null),
        memo: BookMemo.of(null),
        iconId: IconId.of(1),
        deleteFlg: true,
        works,
        updatedAt: Timestamp.of(BOOK_UPDATED_AT),
        authors: [],
        tags: [],
      });
    }

    const RESTORE_PARAMS = { updatedAt: Timestamp.of(NEW_UPDATED_AT), expectedUpdatedAt: Timestamp.of(BOOK_UPDATED_AT) };

    it("自身の削除済みを解除し、更新日時を置き換えること", () => {
      const book = createDeletedBook([work(WORK_ID_1, "作品1", 1, true)]);
      const before = book.toSnapshot();

      const result = book.restore(RESTORE_PARAMS);

      expect(result.isOk()).toBe(true);
      expect(book.toSnapshot()).toEqual({
        ...before,
        deleteFlg: false,
        updatedAt: NEW_UPDATED_AT,
        works: [{ ...workSnapshot(WORK_ID_1, "作品1", 1), updatedAt: NEW_UPDATED_AT }],
      });
    });

    it("表示順を持つ作品はそのまま戻し、表示順を持たない作品は ID 順で末尾に付け、作品の更新日時を置き換えること", () => {
      // 並び順が ID 順と一致しないように並べる
      const book = createDeletedBook([
        work(WORK_ID_3, "作品3", null, true),
        work(WORK_ID_2, "作品2", 1, true),
        work(WORK_ID_1, "作品1", null, true),
      ]);

      book.restore(RESTORE_PARAMS);

      expect(book.toSnapshot().works).toEqual([
        { ...workSnapshot(WORK_ID_3, "作品3", 3), updatedAt: NEW_UPDATED_AT },
        { ...workSnapshot(WORK_ID_2, "作品2", 1), updatedAt: NEW_UPDATED_AT },
        { ...workSnapshot(WORK_ID_1, "作品1", 2), updatedAt: NEW_UPDATED_AT },
      ]);
    });

    it("表示順を持つ作品がない場合、表示順を持たない作品を ID 順で先頭から付けること", () => {
      const book = createDeletedBook([
        work(WORK_ID_2, "作品2", null, true),
        work(WORK_ID_1, "作品1", null, true),
      ]);

      book.restore(RESTORE_PARAMS);

      expect(book.toSnapshot().works.map((e) => ({ id: e.id, sort: e.sort }))).toEqual([
        { id: WORK_ID_2, sort: 2 },
        { id: WORK_ID_1, sort: 1 },
      ]);
    });

    it("画面の表示時点の更新日時が一致しない場合は CONFLICT_BOOK を返し、自身を変更しないこと", () => {
      const book = createDeletedBook([work(WORK_ID_1, "作品1", 1, true), work(WORK_ID_2, "作品2", null, true)]);
      const before = book.toSnapshot();

      const result = book.restore({ updatedAt: Timestamp.of(NEW_UPDATED_AT), expectedUpdatedAt: Timestamp.of(STALE_UPDATED_AT) });

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_BOOK" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("削除されていない場合は throw すること", () => {
      const book = createBook();

      expect(() => book.restore(RESTORE_PARAMS)).toThrow("削除されていない書籍です。");
    });

    it("削除されていない作品が含まれる場合は throw し、自身を変更しないこと", () => {
      const book = createDeletedBook([work(WORK_ID_1, "作品1", 1, true), work(WORK_ID_2, "作品2", 2)]);
      const before = book.toSnapshot();

      expect(() => book.restore(RESTORE_PARAMS)).toThrow("削除されていない作品が含まれています。");
      expect(book.toSnapshot()).toEqual(before);
    });
  });

  describe("update", () => {
    function workParam(id: string, sort: number) {
      return { id: WorkId.of(id), sort: WorkSort.of(sort) };
    }

    /** 書籍情報を固定値で更新するパラメータ（作品の並び順と、画面の表示時点の更新日時を指定する） */
    function updateParam(works: ReturnType<typeof workParam>[], expectedUpdatedAt = BOOK_UPDATED_AT) {
      return {
        title: BookTitle.of("短編集改"),
        publishedDate: PublishedDate.of("2005-08"),
        readingStatus: ReadingStatusId.of(2),
        currentPage: CurrentPage.of(120),
        memo: BookMemo.of("メモ"),
        iconId: IconId.of(3),
        works,
        expectedUpdatedAt: Timestamp.of(expectedUpdatedAt),
        updatedAt: Timestamp.of(NEW_UPDATED_AT),
        authorNames: [],
        tags: [],
      };
    }

    it("自身の書籍情報・更新日時を置き換え、作品は表示順だけを置き換えること（作品の更新日時は変更しない）", () => {
      const book = createBook();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 2),
        workParam(WORK_ID_2, 1),
      ]));

      expect(result.isOk()).toBe(true);
      expect(book.toSnapshot()).toEqual({
        id: BOOK_ID,
        userId: USER_ID,
        title: "短編集改",
        publishedDate: "2005-08",
        readingStatusId: 2,
        currentPage: 120,
        memo: "メモ",
        iconId: 3,
        deleteFlg: false,
        works: [
          workSnapshot(WORK_ID_1, "作品1", 2),
          workSnapshot(WORK_ID_2, "作品2", 1),
        ],
        updatedAt: NEW_UPDATED_AT,
        authors: [],
        tags: [],
      });
    });

    it("削除済みの書籍の場合は throw すること", () => {
      const book = createBook(true);

      expect(() => book.update(updateParam([
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_2, 2),
      ]))).toThrow("既に削除済みの書籍です。");
    });

    it("画面の表示時点の更新日時が一致しない場合は CONFLICT_BOOK を返し、自身を変更しないこと", () => {
      const book = createBook();
      const before = book.toSnapshot();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_2, 2),
      ], STALE_UPDATED_AT));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_BOOK" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("画面の表示時点の更新日時が一致しない場合は、作品の指定の誤りより CONFLICT_BOOK を優先すること", () => {
      const book = createBook();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_1, 1),
      ], STALE_UPDATED_AT));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_BOOK" });
    });

    it("既存の作品が含まれていない場合は WORKS_MISMATCH を返し、自身を変更しないこと", () => {
      const book = createBook();
      const before = book.toSnapshot();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 1),
      ]));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORKS_MISMATCH" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("既存にない作品 ID が含まれる場合は WORKS_MISMATCH を返すこと", () => {
      const book = createBook();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_2, 2),
        workParam(WORK_ID_3, 3),
      ]));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORKS_MISMATCH" });
    });

    it("作品の不一致と不変条件の違反が両方ある場合は WORKS_MISMATCH を返すこと", () => {
      const book = createBook();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_3, 1),
      ]));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORKS_MISMATCH" });
    });

    it("同じ作品 ID が重複して含まれる場合は DUPLICATE_WORK_ID を返し、自身を変更しないこと（作品の不一致より優先する）", () => {
      const book = createBook();
      const before = book.toSnapshot();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_2, 2),
      ]));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_WORKS", errors: [{ type: "DUPLICATE_WORK_ID", id: WORK_ID_1 }] });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("削除されていない作品の表示順が重複する場合は DUPLICATE_WORK_SORT を返し、自身を変更しないこと", () => {
      const book = createBook();
      const before = book.toSnapshot();

      const result = book.update(updateParam([
        workParam(WORK_ID_1, 1),
        workParam(WORK_ID_2, 1),
      ]));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_WORKS", errors: [{ type: "DUPLICATE_WORK_SORT", sort: 1 }] });
      expect(book.toSnapshot()).toEqual(before);
    });

    describe("既に削除済みの作品がある場合", () => {
      it("削除されていない作品だけを送ると成功し、削除済みの作品は変更せずに保持すること", () => {
        const book = createBookWithDeletedWork();

        const result = book.update(updateParam([
          workParam(WORK_ID_1, 2),
          workParam(WORK_ID_2, 1),
        ]));

        expect(result.isOk()).toBe(true);
        const works = book.toSnapshot().works;
        expect(works).toHaveLength(3);
        expect(works).toEqual(expect.arrayContaining([
          workSnapshot(WORK_ID_1, "作品1", 2),
          workSnapshot(WORK_ID_2, "作品2", 1),
          workSnapshot(WORK_ID_3, "作品3", null, true),
        ]));
      });

      it("削除済みの作品の ID が含まれる場合は WORKS_MISMATCH を返し、自身を変更しないこと（画面の表示後に削除された作品の変更を黙って捨てないため）", () => {
        const book = createBookWithDeletedWork();
        const before = book.toSnapshot();

        const result = book.update(updateParam([
          workParam(WORK_ID_1, 1),
          workParam(WORK_ID_2, 2),
          workParam(WORK_ID_3, 3),
        ]));

        expect(result._unsafeUnwrapErr()).toEqual({ type: "WORKS_MISMATCH" });
        expect(book.toSnapshot()).toEqual(before);
      });

      it("削除済みの作品（表示順なし）があっても、表示順の重複として扱わないこと", () => {
        const book = createBookWithDeletedWork();

        const result = book.update(updateParam([
          workParam(WORK_ID_1, 3),
          workParam(WORK_ID_2, 2),
        ]));

        expect(result.isOk()).toBe(true);
      });
    });

    describe("著者", () => {
      /** 作品1・作品2と、著者1件（AUTHOR_ID_1「既存の著者」）を持つ書籍集約 */
      function createBookWithAuthor(): BookAggregate {
        return BookAggregate.reconstruct({
          id: BookId.of(BOOK_ID),
          userId: UserId.of(USER_ID),
          title: BookTitle.of("短編集"),
          publishedDate: PublishedDate.of(null),
          readingStatusId: ReadingStatusId.of(1),
          currentPage: CurrentPage.of(null),
          memo: BookMemo.of(null),
          iconId: IconId.of(1),
          deleteFlg: false,
          works: [
            work(WORK_ID_1, "作品1", 1),
            work(WORK_ID_2, "作品2", 2),
          ],
          updatedAt: Timestamp.of(BOOK_UPDATED_AT),
          authors: [
            AuthorEntity.reconstruct({ id: AuthorId.of(AUTHOR_ID_1), name: AuthorName.of("既存の著者"), sortOrder: AuthorSortOrder.of(1), deleteFlg: false }),
          ],
          tags: [],
        });
      }

      const WORKS = [workParam(WORK_ID_1, 1), workParam(WORK_ID_2, 2)];

      it("既存の著者を、引数の著者で全件置き換えること（入力順に 1 始まりの表示順・未削除で、新しい ID を採番する）", () => {
        const book = createBookWithAuthor();

        const result = book.update({ ...updateParam(WORKS), authorNames: authorNames("東野圭吾", "湊かなえ") });

        expect(result.isOk()).toBe(true);
        const authors = book.toSnapshot().authors;
        expect(authors).toEqual([
          { id: expect.stringMatching(ULID_PATTERN), name: "東野圭吾", sortOrder: 1, deleteFlg: false },
          { id: expect.stringMatching(ULID_PATTERN), name: "湊かなえ", sortOrder: 2, deleteFlg: false },
        ]);
        expect(authors.map((e) => e.id)).not.toContain(AUTHOR_ID_1);
      });

      it("著者が空の場合は、既存の著者をすべて取り除くこと", () => {
        const book = createBookWithAuthor();

        const result = book.update({ ...updateParam(WORKS), authorNames: [] });

        expect(result.isOk()).toBe(true);
        expect(book.toSnapshot().authors).toEqual([]);
      });

      it("著者名が重複する場合は DUPLICATE_AUTHOR_NAME を返し、自身を変更しないこと", () => {
        const book = createBookWithAuthor();
        const before = book.toSnapshot();

        const result = book.update({ ...updateParam(WORKS), authorNames: authorNames("東野圭吾", "東野圭吾") });

        expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_AUTHOR_NAME", names: ["東野圭吾"] });
        expect(book.toSnapshot()).toEqual(before);
      });

      it("画面の表示時点の更新日時が一致しない場合は、著者名の重複より CONFLICT_BOOK を優先すること", () => {
        const book = createBookWithAuthor();

        const result = book.update({ ...updateParam(WORKS, STALE_UPDATED_AT), authorNames: authorNames("東野圭吾", "東野圭吾") });

        expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_BOOK" });
      });

      it("作品の指定が既存の作品と一致しない場合は、著者名の重複より WORKS_MISMATCH を優先すること", () => {
        const book = createBookWithAuthor();

        const result = book.update({ ...updateParam([workParam(WORK_ID_1, 1)]), authorNames: authorNames("東野圭吾", "東野圭吾") });

        expect(result._unsafeUnwrapErr()).toEqual({ type: "WORKS_MISMATCH" });
      });
    });

    describe("タグ", () => {
      /** 作品1・作品2と、書籍タグ1件（BOOK_TAG_ID_1。タグ TAG_ID_1）を持つ書籍集約 */
      function createBookWithTag(): BookAggregate {
        return BookAggregate.reconstruct({
          id: BookId.of(BOOK_ID),
          userId: UserId.of(USER_ID),
          title: BookTitle.of("短編集"),
          publishedDate: PublishedDate.of(null),
          readingStatusId: ReadingStatusId.of(1),
          currentPage: CurrentPage.of(null),
          memo: BookMemo.of(null),
          iconId: IconId.of(1),
          deleteFlg: false,
          works: [
            work(WORK_ID_1, "作品1", 1),
            work(WORK_ID_2, "作品2", 2),
          ],
          updatedAt: Timestamp.of(BOOK_UPDATED_AT),
          authors: [],
          tags: [
            { id: BookTagId.of(BOOK_TAG_ID_1), tagId: TagId.of(TAG_ID_1), name: TagName.of("名探偵"), sortOrder: TagSortOrder.of(1) },
          ],
        });
      }

      const WORKS = [workParam(WORK_ID_1, 1), workParam(WORK_ID_2, 2)];

      it("既存の書籍タグを、引数のタグで全件置き換えること（入力順に 1 始まりの表示順で、新しい書籍タグ ID を採番する）", () => {
        const book = createBookWithTag();

        const result = book.update({ ...updateParam(WORKS), tags: [tag(TAG_ID_2, "トリック"), tag(TAG_ID_1, "名探偵")] });

        expect(result.isOk()).toBe(true);
        const tags = book.toSnapshot().tags;
        expect(tags).toEqual([
          { id: expect.stringMatching(ULID_PATTERN), tagId: TAG_ID_2, name: "トリック", sortOrder: 1 },
          { id: expect.stringMatching(ULID_PATTERN), tagId: TAG_ID_1, name: "名探偵", sortOrder: 2 },
        ]);
        expect(tags.map((e) => e.id)).not.toContain(BOOK_TAG_ID_1);
      });

      it("タグが空の場合は、既存の書籍タグをすべて取り除くこと", () => {
        const book = createBookWithTag();

        const result = book.update({ ...updateParam(WORKS), tags: [] });

        expect(result.isOk()).toBe(true);
        expect(book.toSnapshot().tags).toEqual([]);
      });

      it("タグが重複する場合は DUPLICATE_TAG を返し、自身を変更しないこと", () => {
        const book = createBookWithTag();
        const before = book.toSnapshot();

        const result = book.update({ ...updateParam(WORKS), tags: [tag(TAG_ID_2, "トリック"), tag(TAG_ID_2, "トリック")] });

        expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TAG", names: ["トリック"] });
        expect(book.toSnapshot()).toEqual(before);
      });

      it("画面の表示時点の更新日時が一致しない場合は、タグの重複より CONFLICT_BOOK を優先すること", () => {
        const book = createBookWithTag();

        const result = book.update({ ...updateParam(WORKS, STALE_UPDATED_AT), tags: [tag(TAG_ID_2, "トリック"), tag(TAG_ID_2, "トリック")] });

        expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_BOOK" });
      });

      it("作品の指定が既存の作品と一致しない場合は、タグの重複より WORKS_MISMATCH を優先すること", () => {
        const book = createBookWithTag();

        const result = book.update({ ...updateParam([workParam(WORK_ID_1, 1)]), tags: [tag(TAG_ID_2, "トリック"), tag(TAG_ID_2, "トリック")] });

        expect(result._unsafeUnwrapErr()).toEqual({ type: "WORKS_MISMATCH" });
      });

      it("著者名とタグが両方重複する場合は、DUPLICATE_AUTHOR_NAME を優先すること", () => {
        const book = createBookWithTag();

        const result = book.update({ ...updateParam(WORKS), authorNames: authorNames("東野圭吾", "東野圭吾"), tags: [tag(TAG_ID_2, "トリック"), tag(TAG_ID_2, "トリック")] });

        expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_AUTHOR_NAME", names: ["東野圭吾"] });
      });
    });
  });

  describe("createWork", () => {
    function createWorkParam(title: string) {
      return {
        title: WorkTitle.of(title),
        memo: WorkMemo.of("作品メモ"),
        iconId: IconId.of(4),
        updatedAt: Timestamp.of(NEW_UPDATED_AT),
      };
    }

    it("新しい ID を採番した作品を、削除されていない作品の表示順の最大値+1 で末尾に追加して返し、既存の作品・書籍情報（更新日時を含む）は変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.createWork(createWorkParam("作品4"));

      const created = result._unsafeUnwrap().toSnapshot();
      expect(created.id).toMatch(ULID_PATTERN);
      // 削除済みの作品3（表示順 null）は最大値の計算に含めない
      expect(created).toEqual({ id: created.id, title: "作品4", sort: 3, memo: "作品メモ", iconId: 4, deleteFlg: false, updatedAt: NEW_UPDATED_AT });
      expect(book.toSnapshot()).toEqual({ ...before, works: [...before.works, created] });
    });

    it("削除済みの書籍の場合は throw すること", () => {
      const book = createBook(true);

      expect(() => book.createWork(createWorkParam("作品4"))).toThrow("既に削除済みの書籍です。");
    });

    it("削除されていない作品と作品名が重複する場合は DUPLICATE_WORK_TITLE を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.createWork(createWorkParam("作品2"));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_WORK_TITLE", title: "作品2" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("削除済みの作品とだけ作品名が重複する場合は DUPLICATE_DELETED_WORK_TITLE を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.createWork(createWorkParam("作品3"));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_WORK_TITLE", title: "作品3" });
      expect(book.toSnapshot()).toEqual(before);
    });
  });

  describe("updateWork", () => {
    function updateWorkParam(id: string, title: string, expectedUpdatedAt = WORK_UPDATED_AT) {
      return {
        id: WorkId.of(id),
        title: WorkTitle.of(title),
        memo: WorkMemo.of("作品メモ"),
        iconId: IconId.of(4),
        expectedUpdatedAt: Timestamp.of(expectedUpdatedAt),
        updatedAt: Timestamp.of(NEW_UPDATED_AT),
      };
    }

    it("更新後の作品を返し、自身の対象の作品の作品名・メモ・アイコン・更新日時だけを置き換え、表示順・削除フラグ・他の作品・書籍情報（更新日時を含む）は変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.updateWork(updateWorkParam(WORK_ID_2, "作品2改"));

      expect(result._unsafeUnwrap().toSnapshot()).toEqual({ id: WORK_ID_2, title: "作品2改", sort: 2, memo: "作品メモ", iconId: 4, deleteFlg: false, updatedAt: NEW_UPDATED_AT });
      expect(book.toSnapshot()).toEqual({
        ...before,
        works: [
          workSnapshot(WORK_ID_1, "作品1", 1),
          { id: WORK_ID_2, title: "作品2改", sort: 2, memo: "作品メモ", iconId: 4, deleteFlg: false, updatedAt: NEW_UPDATED_AT },
          workSnapshot(WORK_ID_3, "作品3", null, true),
        ],
      });
    });

    it("作品名を変えずに更新できること（自身の作品名とは重複扱いしない）", () => {
      const book = createBookWithDeletedWork();

      const result = book.updateWork(updateWorkParam(WORK_ID_1, "作品1"));

      expect(result.isOk()).toBe(true);
    });

    it("削除済みの書籍の場合は throw すること", () => {
      const book = createBook(true);

      expect(() => book.updateWork(updateWorkParam(WORK_ID_1, "作品1改"))).toThrow();
    });

    it("書籍に存在しない作品の場合は WORK_NOT_FOUND を返すこと", () => {
      const book = createBook();

      const result = book.updateWork(updateWorkParam(WORK_ID_3, "作品3改"));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORK_NOT_FOUND" });
    });

    it("削除済みの作品の場合は WORK_NOT_FOUND を返すこと", () => {
      const book = createBookWithDeletedWork();

      const result = book.updateWork(updateWorkParam(WORK_ID_3, "作品3改"));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORK_NOT_FOUND" });
    });

    it("画面の表示時点の作品の更新日時が一致しない場合は CONFLICT_WORK を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.updateWork(updateWorkParam(WORK_ID_1, "作品1改", STALE_UPDATED_AT));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_WORK" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("画面の表示時点の作品の更新日時が一致しない場合は、作品名の重複より CONFLICT_WORK を優先すること", () => {
      const book = createBookWithDeletedWork();

      const result = book.updateWork(updateWorkParam(WORK_ID_1, "作品2", STALE_UPDATED_AT));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_WORK" });
    });

    it("削除されていない他の作品と作品名が重複する場合は DUPLICATE_WORK_TITLE を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.updateWork(updateWorkParam(WORK_ID_1, "作品2"));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_WORK_TITLE", title: "作品2" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("削除済みの作品とだけ作品名が重複する場合は DUPLICATE_DELETED_WORK_TITLE を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.updateWork(updateWorkParam(WORK_ID_1, "作品3"));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_WORK_TITLE", title: "作品3" });
      expect(book.toSnapshot()).toEqual(before);
    });
  });

  describe("deleteWork", () => {
    function deleteWorkParam(id: string, expectedUpdatedAt = WORK_UPDATED_AT) {
      return {
        id: WorkId.of(id),
        expectedUpdatedAt: Timestamp.of(expectedUpdatedAt),
        updatedAt: Timestamp.of(NEW_UPDATED_AT),
      };
    }

    /** 作品1（未削除）・作品3（個別に削除済み）を持つ書籍集約（削除されていない作品が1件だけ） */
    function createBookWithLastWork(): BookAggregate {
      return BookAggregate.reconstruct({
        id: BookId.of(BOOK_ID),
        userId: UserId.of(USER_ID),
        title: BookTitle.of("短編集"),
        publishedDate: PublishedDate.of(null),
        readingStatusId: ReadingStatusId.of(1),
        currentPage: CurrentPage.of(null),
        memo: BookMemo.of(null),
        iconId: IconId.of(1),
        deleteFlg: false,
        works: [
          work(WORK_ID_1, "作品1", 1),
          work(WORK_ID_3, "作品3", null, true),
        ],
        updatedAt: Timestamp.of(BOOK_UPDATED_AT),
        authors: [],
        tags: [],
      });
    }

    it("削除後の作品を返し、自身の対象の作品だけを削除済み・表示順なし・削除後の更新日時にし、作品の他の値・他の作品・書籍情報（更新日時を含む）は変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();
      const deletedWork = { ...workSnapshot(WORK_ID_2, "作品2", null, true), updatedAt: NEW_UPDATED_AT };

      const result = book.deleteWork(deleteWorkParam(WORK_ID_2));

      expect(result._unsafeUnwrap().toSnapshot()).toEqual(deletedWork);
      expect(book.toSnapshot()).toEqual({
        ...before,
        works: [
          workSnapshot(WORK_ID_1, "作品1", 1),
          deletedWork,
          workSnapshot(WORK_ID_3, "作品3", null, true),
        ],
      });
    });

    it("削除済みの書籍の場合は throw すること", () => {
      const book = createBook(true);

      expect(() => book.deleteWork(deleteWorkParam(WORK_ID_1))).toThrow();
    });

    it("書籍に存在しない作品の場合は WORK_NOT_FOUND を返し、自身を変更しないこと", () => {
      const book = createBook();
      const before = book.toSnapshot();

      const result = book.deleteWork(deleteWorkParam(WORK_ID_3));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORK_NOT_FOUND" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("削除済みの作品の場合は（throw せず）WORK_NOT_FOUND を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.deleteWork(deleteWorkParam(WORK_ID_3));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORK_NOT_FOUND" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("画面の表示時点の作品の更新日時が一致しない場合は CONFLICT_WORK を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWork();
      const before = book.toSnapshot();

      const result = book.deleteWork(deleteWorkParam(WORK_ID_1, STALE_UPDATED_AT));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_WORK" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("画面の表示時点の作品の更新日時が一致しない場合は、最後の1作品の判定より CONFLICT_WORK を優先すること", () => {
      const book = createBookWithLastWork();

      const result = book.deleteWork(deleteWorkParam(WORK_ID_1, STALE_UPDATED_AT));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_WORK" });
    });

    it("削除対象の他に削除されていない作品がない場合は ALL_WORK_DELETED を返し、自身を変更しないこと", () => {
      const book = createBookWithLastWork();
      const before = book.toSnapshot();

      const result = book.deleteWork(deleteWorkParam(WORK_ID_1));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "ALL_WORK_DELETED" });
      expect(book.toSnapshot()).toEqual(before);
    });
  });

  describe("restoreWork", () => {
    function restoreWorkParam(id: string, expectedUpdatedAt = WORK_UPDATED_AT) {
      return {
        id: WorkId.of(id),
        expectedUpdatedAt: Timestamp.of(expectedUpdatedAt),
        updatedAt: Timestamp.of(NEW_UPDATED_AT),
      };
    }

    /**
     * 作品1（未削除・表示順 3）・作品2（個別に削除済み）・作品3（削除済みで表示順 5 を持つ）を持つ書籍集約
     * 作品3の状態は実運用では起きないが、削除済みの作品を採番の対象にしないことを確かめるために置く
     */
    function createBookWithDeletedWorks(): BookAggregate {
      return BookAggregate.reconstruct({
        id: BookId.of(BOOK_ID),
        userId: UserId.of(USER_ID),
        title: BookTitle.of("短編集"),
        publishedDate: PublishedDate.of(null),
        readingStatusId: ReadingStatusId.of(1),
        currentPage: CurrentPage.of(null),
        memo: BookMemo.of(null),
        iconId: IconId.of(1),
        deleteFlg: false,
        works: [
          work(WORK_ID_1, "作品1", 3),
          work(WORK_ID_2, "作品2", null, true),
          work(WORK_ID_3, "作品3", 5, true),
        ],
        updatedAt: Timestamp.of(BOOK_UPDATED_AT),
        authors: [],
        tags: [],
      });
    }

    it("復元後の作品を返し、自身の対象の作品だけを、削除されていない作品の表示順の最大値+1・復元後の更新日時で復元し、作品の他の値・他の作品・書籍情報（更新日時を含む）は変更しないこと", () => {
      const book = createBookWithDeletedWorks();
      const before = book.toSnapshot();
      const restoredWork = { ...workSnapshot(WORK_ID_2, "作品2", 4), updatedAt: NEW_UPDATED_AT };

      const result = book.restoreWork(restoreWorkParam(WORK_ID_2));

      expect(result._unsafeUnwrap().toSnapshot()).toEqual(restoredWork);
      expect(book.toSnapshot()).toEqual({
        ...before,
        works: [
          workSnapshot(WORK_ID_1, "作品1", 3),
          restoredWork,
          workSnapshot(WORK_ID_3, "作品3", 5, true),
        ],
      });
    });

    it("削除されていない作品がない場合は、先頭の表示順で復元すること", () => {
      const book = BookAggregate.reconstruct({
        id: BookId.of(BOOK_ID),
        userId: UserId.of(USER_ID),
        title: BookTitle.of("短編集"),
        publishedDate: PublishedDate.of(null),
        readingStatusId: ReadingStatusId.of(1),
        currentPage: CurrentPage.of(null),
        memo: BookMemo.of(null),
        iconId: IconId.of(1),
        deleteFlg: false,
        works: [work(WORK_ID_1, "作品1", null, true)],
        updatedAt: Timestamp.of(BOOK_UPDATED_AT),
        authors: [],
        tags: [],
      });

      const result = book.restoreWork(restoreWorkParam(WORK_ID_1));

      expect(result._unsafeUnwrap().sort.value).toBe(WorkSort.FIRST);
    });

    it("削除済みの書籍の場合は throw すること", () => {
      const book = createBook(true);

      expect(() => book.restoreWork(restoreWorkParam(WORK_ID_1))).toThrow();
    });

    it.each([
      ["書籍に存在しない", WORK_ID_3, createBook],
      ["削除されていない", WORK_ID_1, createBookWithDeletedWorks],
    ])("%s作品の場合は WORK_NOT_FOUND を返し、自身を変更しないこと", (_, workId, createTarget) => {
      const book = createTarget();
      const before = book.toSnapshot();

      const result = book.restoreWork(restoreWorkParam(workId));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "WORK_NOT_FOUND" });
      expect(book.toSnapshot()).toEqual(before);
    });

    it("画面の表示時点の作品の更新日時が一致しない場合は CONFLICT_WORK を返し、自身を変更しないこと", () => {
      const book = createBookWithDeletedWorks();
      const before = book.toSnapshot();

      const result = book.restoreWork(restoreWorkParam(WORK_ID_2, STALE_UPDATED_AT));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "CONFLICT_WORK" });
      expect(book.toSnapshot()).toEqual(before);
    });
  });
});
