import { afterEach, describe, it, expect, vi } from "vitest";
import { CreateBookUsecase } from "..";
import { BookTitleUniquenessDomainService, IconValidityDomainService, TagAggregate, TagEntity, TagId, TagName, UserId, type IBookTitleUniquenessRepository, type ICreateBookRepository, type IIconValidityRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

const BODY = {
  title: "容疑者Xの献身",
  publishedDate: "2005-08",
  currentPage: 120,
  memo: "メモ",
  iconId: 2,
  authorNames: [],
  tags: [],
};

type Options = {
  iconExists?: boolean;
  duplicatedIds?: { id: string, deleteFlg: boolean }[];
  /** ユーザーの既存のタグ */
  existingTags?: { id: string, name: string }[];
};

function createUsecase({ iconExists = true, duplicatedIds = [], existingTags = [] }: Options = {}) {
  const createBookRepository = {
    createBook: vi.fn<ICreateBookRepository["createBook"]>().mockResolvedValue(),
    findTag: vi.fn<ICreateBookRepository["findTag"]>().mockImplementation(async () => TagAggregate.reconstruct(
      existingTags.map((tag) => TagEntity.reconstruct({ id: TagId.of(tag.id), name: TagName.of(tag.name) })),
    )),
  } satisfies ICreateBookRepository;
  const uniquenessRepository = {
    findBook: vi.fn<IBookTitleUniquenessRepository["findBook"]>().mockResolvedValue(duplicatedIds),
  } satisfies IBookTitleUniquenessRepository;
  const iconValidityRepository = {
    findValidIds: vi.fn<IIconValidityRepository["findValidIds"]>().mockImplementation(async (iconIds) => iconExists ? iconIds.map((e) => e.value) : []),
  } satisfies IIconValidityRepository;

  const usecase = new CreateBookUsecase(
    createBookRepository,
    new BookTitleUniquenessDomainService(uniquenessRepository),
    new IconValidityDomainService(iconValidityRepository),
  );

  return { usecase, createBookRepository, uniquenessRepository, iconValidityRepository };
}

describe("CreateBookUsecase", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("書籍と、書籍タイトル・アイコンを引き継いだ作品1件を、現在日時を更新日時として保存し、その内容を返すこと", async () => {
    const NOW = "2026-01-02T00:00:00.000Z";
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(NOW));
    const { usecase, createBookRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, body: BODY });

    expect(createBookRepository.createBook).toHaveBeenCalledTimes(1);
    const savedBook = createBookRepository.createBook.mock.calls[0]?.[0];
    expect(savedBook?.toSnapshot()).toEqual({
      id: expect.stringMatching(ULID_PATTERN),
      userId: USER_ID.value,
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
          updatedAt: NOW,
        },
      ],
      updatedAt: NOW,
      authors: [],
      tags: [],
    });

    expect(result.isOk()).toBe(true);
    const dto = result._unsafeUnwrap();
    expect(dto.value.id).toBe(savedBook?.id.value);
    expect(dto.value.title).toBe("容疑者Xの献身");
    expect(dto.value.updatedAt).toBe(NOW);
    expect(dto.value.works).toHaveLength(1);
    expect(dto.value.works[0]?.title).toBe("容疑者Xの献身");
  });

  it("出版日・現在のページ数・メモが未指定の場合、null で保存されること", async () => {
    const { usecase, createBookRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, body: { title: "容疑者Xの献身", iconId: 1, authorNames: [], tags: [] } });

    const snapshot = createBookRepository.createBook.mock.calls[0]?.[0].toSnapshot();
    expect(snapshot?.publishedDate).toBeNull();
    expect(snapshot?.currentPage).toBeNull();
    expect(snapshot?.memo).toBeNull();
  });

  it("アイコンが無効な場合、INVALID_ICON を返し、保存しないこと", async () => {
    const { usecase, createBookRepository } = createUsecase({ iconExists: false });

    const result = await usecase.execute({ userId: USER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_ICON" });
    expect(createBookRepository.createBook).not.toHaveBeenCalled();
  });

  it("削除されていない同名の書籍が存在する場合、DUPLICATE_TITLE を返し、保存しないこと", async () => {
    const { usecase, createBookRepository } = createUsecase({ duplicatedIds: [{ id: "01BX5ZZKBKACTAV9WEVGEMMVRZ", deleteFlg: false }] });

    const result = await usecase.execute({ userId: USER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TITLE" });
    expect(createBookRepository.createBook).not.toHaveBeenCalled();
  });

  it("削除済みの同名の書籍だけが存在する場合、DUPLICATE_DELETED_TITLE を返し、保存しないこと", async () => {
    const { usecase, createBookRepository } = createUsecase({ duplicatedIds: [{ id: "01BX5ZZKBKACTAV9WEVGEMMVRZ", deleteFlg: true }] });

    const result = await usecase.execute({ userId: USER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_TITLE" });
    expect(createBookRepository.createBook).not.toHaveBeenCalled();
  });

  it("指定したユーザー・タイトルで同名書籍を問い合わせること", async () => {
    const { usecase, uniquenessRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, body: { ...BODY, title: "  容疑者Xの献身  " } });

    const [userId, , bookTitle] = uniquenessRepository.findBook.mock.calls[0] ?? [];
    expect(userId).toBe(USER_ID);
    expect(bookTitle?.value).toBe("容疑者Xの献身");
  });

  it("入力値が制約を満たさない場合、INVALID_INPUT で違反をすべて項目名とともに返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, createBookRepository, uniquenessRepository, iconValidityRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      body: {
        title: "   ",
        publishedDate: "2024-04-31",
        currentPage: -1,
        memo: "あ".repeat(2001),
        iconId: 0,
        authorNames: [{ name: "あ".repeat(101) }],
        tags: [{ name: "あ".repeat(31) }],
      },
    });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [
        { field: "title", error: { type: "BOOK_TITLE_EMPTY" } },
        { field: "publishedDate", error: { type: "PUBLISHED_DATE_NOT_EXIST" } },
        { field: "currentPage", error: { type: "CURRENT_PAGE_INVALID", min: 0 } },
        { field: "memo", error: { type: "BOOK_MEMO_TOO_LONG", max: 2000 } },
        { field: "iconId", error: { type: "ICON_ID_INVALID" } },
        { field: "authorNames.0.name", error: { type: "AUTHOR_NAME_TOO_LONG", max: 100 } },
        { field: "tags.0.name", error: { type: "TAG_NAME_TOO_LONG", max: 30 } },
      ],
    });
    expect(iconValidityRepository.findValidIds).not.toHaveBeenCalled();
    expect(uniquenessRepository.findBook).not.toHaveBeenCalled();
    expect(createBookRepository.createBook).not.toHaveBeenCalled();
  });

  describe("著者", () => {
    it("著者を入力順に、1 から始まる表示順で保存すること（前後の空白は除去する）", async () => {
      const { usecase, createBookRepository } = createUsecase();

      await usecase.execute({ userId: USER_ID, body: { ...BODY, authorNames: [{ name: " 東野圭吾 " }, { name: "湊かなえ" }] } });

      const authors = createBookRepository.createBook.mock.calls[0]?.[0].toSnapshot().authors;
      expect(authors?.map((e) => ({ name: e.name, sortOrder: e.sortOrder }))).toEqual([
        { name: "東野圭吾", sortOrder: 1 },
        { name: "湊かなえ", sortOrder: 2 },
      ]);
    });

    it("著者名が空欄・空白のみの著者は、エラーにせず省き、残りの著者に詰めて表示順を振ること", async () => {
      const { usecase, createBookRepository } = createUsecase();

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, authorNames: [{ name: "" }, { name: "東野圭吾" }, { name: "　 " }, { name: "湊かなえ" }] } });

      expect(result.isOk()).toBe(true);
      const authors = createBookRepository.createBook.mock.calls[0]?.[0].toSnapshot().authors;
      expect(authors?.map((e) => ({ name: e.name, sortOrder: e.sortOrder }))).toEqual([
        { name: "東野圭吾", sortOrder: 1 },
        { name: "湊かなえ", sortOrder: 2 },
      ]);
    });

    it("著者名の制約違反の項目名は、空欄を省く前の添字にすること", async () => {
      const { usecase, createBookRepository } = createUsecase();

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, authorNames: [{ name: "" }, { name: "あ".repeat(101) }] } });

      expect(result._unsafeUnwrapErr()).toEqual({
        type: "INVALID_INPUT",
        errors: [{ field: "authorNames.1.name", error: { type: "AUTHOR_NAME_TOO_LONG", max: 100 } }],
      });
      expect(createBookRepository.createBook).not.toHaveBeenCalled();
    });

    it("著者名が重複する場合、DUPLICATE_AUTHOR_NAME を返し、保存しないこと（前後の空白を除いた値で判定する）", async () => {
      const { usecase, createBookRepository } = createUsecase();

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, authorNames: [{ name: "東野圭吾" }, { name: " 東野圭吾" }] } });

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_AUTHOR_NAME", names: ["東野圭吾"] });
      expect(createBookRepository.createBook).not.toHaveBeenCalled();
    });
  });

  describe("タグの入力値", () => {
    it("ID を持たないタグの名前が制約を満たさない場合、INVALID_INPUT で返し、項目名は空欄を省く前の添字にすること", async () => {
      const { usecase, createBookRepository } = createUsecase();

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ name: "" }, { name: "あ".repeat(31) }] } });

      expect(result._unsafeUnwrapErr()).toEqual({
        type: "INVALID_INPUT",
        errors: [{ field: "tags.1.name", error: { type: "TAG_NAME_TOO_LONG", max: 30 } }],
      });
      expect(createBookRepository.createBook).not.toHaveBeenCalled();
    });

    it("ID を持たないタグの名前が空欄・空白のみの場合は、エラーにせず省くこと", async () => {
      const { usecase } = createUsecase();

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ name: "" }, { name: "　 " }] } });

      expect(result.isOk()).toBe(true);
    });

    it("ID を持つタグの名前は検証しないこと", async () => {
      const { usecase } = createUsecase({ existingTags: [
        { id: "01BX5ZZKBKACTAV9WEVGEMMVS0", name: "ミステリー" },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVS1", name: "本格" },
      ] });

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ id: "01BX5ZZKBKACTAV9WEVGEMMVS0", name: "あ".repeat(31) }, { id: "01BX5ZZKBKACTAV9WEVGEMMVS1", name: "" }] } });

      expect(result.isOk()).toBe(true);
    });
  });

  describe("タグ", () => {
    const EXISTING_TAG_ID_1 = "01BX5ZZKBKACTAV9WEVGEMMVS0";
    const EXISTING_TAG_ID_2 = "01BX5ZZKBKACTAV9WEVGEMMVS1";
    const UNKNOWN_TAG_ID = "01BX5ZZKBKACTAV9WEVGEMMVS2";
    const EXISTING_TAGS = [
      { id: EXISTING_TAG_ID_1, name: "ミステリー" },
      { id: EXISTING_TAG_ID_2, name: "短編集" },
    ];

    it("指定したユーザーのタグを取得すること", async () => {
      const { usecase, createBookRepository } = createUsecase();

      await usecase.execute({ userId: USER_ID, body: BODY });

      expect(createBookRepository.findTag).toHaveBeenCalledWith(USER_ID);
    });

    it("既存のタグと新規のタグを入力順に、1 から始まる表示順で書籍に付け、新規のタグだけを作成して保存すること", async () => {
      const { usecase, createBookRepository } = createUsecase({ existingTags: EXISTING_TAGS });

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ id: EXISTING_TAG_ID_2, name: "短編集" }, { name: " 本格 " }] } });

      expect(result.isOk()).toBe(true);
      const [savedBook, createdTags] = createBookRepository.createBook.mock.calls[0] ?? [];
      const created = createdTags?.map((tag) => tag.toSnapshot());
      expect(created).toEqual([{ id: expect.stringMatching(ULID_PATTERN), name: "本格" }]);
      expect(savedBook?.toSnapshot().tags).toEqual([
        { id: expect.stringMatching(ULID_PATTERN), tagId: EXISTING_TAG_ID_2, name: "短編集", sortOrder: 1 },
        { id: expect.stringMatching(ULID_PATTERN), tagId: created?.[0]?.id, name: "本格", sortOrder: 2 },
      ]);
    });

    it("タグを指定しない場合は、タグを作成せず書籍にも付けないこと", async () => {
      const { usecase, createBookRepository } = createUsecase({ existingTags: EXISTING_TAGS });

      await usecase.execute({ userId: USER_ID, body: BODY });

      const [savedBook, createdTags] = createBookRepository.createBook.mock.calls[0] ?? [];
      expect(createdTags).toEqual([]);
      expect(savedBook?.toSnapshot().tags).toEqual([]);
    });

    it("存在しない ID のタグを指定した場合、INVALID_TAG_ID を返し、保存しないこと", async () => {
      const { usecase, createBookRepository } = createUsecase({ existingTags: EXISTING_TAGS });

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ id: UNKNOWN_TAG_ID, name: "不明" }] } });

      expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_TAG_ID" });
      expect(createBookRepository.createBook).not.toHaveBeenCalled();
    });

    it("新規のタグの名前が既存のタグと重複する場合、EXISTING_TAG_NAME を返し、保存しないこと", async () => {
      const { usecase, createBookRepository } = createUsecase({ existingTags: EXISTING_TAGS });

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ name: "ミステリー" }] } });

      expect(result._unsafeUnwrapErr()).toEqual({ type: "EXISTING_TAG_NAME", names: ["ミステリー"] });
      expect(createBookRepository.createBook).not.toHaveBeenCalled();
    });

    it("新規のタグ同士で名前が重複する場合、DUPLICATE_TAG_NAME を返し、保存しないこと", async () => {
      const { usecase, createBookRepository } = createUsecase({ existingTags: EXISTING_TAGS });

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ name: "本格" }, { name: "本格" }] } });

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TAG_NAME", names: ["本格"] });
      expect(createBookRepository.createBook).not.toHaveBeenCalled();
    });

    it("同じ既存のタグを重複して指定した場合、DUPLICATE_TAG を返し、保存しないこと", async () => {
      const { usecase, createBookRepository } = createUsecase({ existingTags: EXISTING_TAGS });

      const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, tags: [{ id: EXISTING_TAG_ID_1, name: "ミステリー" }, { id: EXISTING_TAG_ID_1, name: "ミステリー" }] } });

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TAG", names: ["ミステリー"] });
      expect(createBookRepository.createBook).not.toHaveBeenCalled();
    });
  });

  it("違反している項目だけを INVALID_INPUT で返すこと", async () => {
    const { usecase } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, body: { ...BODY, title: "   " } });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [{ field: "title", error: { type: "BOOK_TITLE_EMPTY" } }],
    });
  });
});
