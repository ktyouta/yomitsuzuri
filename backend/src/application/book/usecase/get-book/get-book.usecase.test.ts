import { describe, it, expect, vi } from "vitest";
import { GetBookUsecase } from "..";
import { UserId, type AuthorItem, type BookItem, type BookTagItem, type IGetBookRepository, type WorkItem } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const BOOK_ID = "01BX5ZZKBKACTAV9WEVGEMMVRZ";

const BOOK: BookItem = {
  id: "01BX5ZZKBKACTAV9WEVGEMMVRZ",
  title: "テスト書籍",
  publishedDate: null,
  readingStatusId: 1,
  readingStatusLabel: "未読",
  currentPage: null,
  memo: null,
  iconId: 1,
  icon: "📘",
  updatedAt: "2026-10-01T00:00:00.000Z",
};

const WORKS: WorkItem[] = [
  { id: "01BX5ZZKBKACTAV9WEVGEMMVS0", title: "テスト書籍", sort: 1, memo: null, iconId: 1, icon: "📘", deleteFlg: false },
];

const AUTHORS: AuthorItem[] = [
  { name: "著者A" },
  { name: "著者B" },
];

const TAGS: BookTagItem[] = [
  { id: "01BX5ZZKBKACTAV9WEVGEMMVT0", name: "ミステリー", sort: 1 },
  { id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格", sort: 2 },
];

function createRepository(book: BookItem | null, works: WorkItem[], authors: AuthorItem[], tags: BookTagItem[]) {
  return {
    findBook: vi.fn<IGetBookRepository["findBook"]>().mockResolvedValue(book),
    findWork: vi.fn<IGetBookRepository["findWork"]>().mockResolvedValue(works),
    findAuthor: vi.fn<IGetBookRepository["findAuthor"]>().mockResolvedValue(authors),
    findBookTag: vi.fn<IGetBookRepository["findBookTag"]>().mockResolvedValue(tags),
  } satisfies IGetBookRepository;
}

describe("GetBookUsecase", () => {
  it("取得した書籍情報・作品一覧・著者一覧・タグ一覧をそのまま返すこと", async () => {
    const usecase = new GetBookUsecase(createRepository(BOOK, WORKS, AUTHORS, TAGS));

    const result = await usecase.execute({ userId: USER_ID, bookId: BOOK_ID });

    expect(result._unsafeUnwrap().value).toEqual({ ...BOOK, works: WORKS, authors: AUTHORS, tags: TAGS });
  });

  it("書籍が取得できない場合、NOT_FOUND を返すこと", async () => {
    const usecase = new GetBookUsecase(createRepository(null, [], [], []));

    const result = await usecase.execute({ userId: USER_ID, bookId: BOOK_ID });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
  });

  it("指定したユーザー・書籍IDで書籍・作品一覧・著者一覧・タグ一覧を問い合わせること", async () => {
    const repository = createRepository(BOOK, WORKS, AUTHORS, TAGS);
    const usecase = new GetBookUsecase(repository);

    await usecase.execute({ userId: USER_ID, bookId: BOOK_ID });

    const [bookUserId, bookId] = repository.findBook.mock.calls[0];
    expect(bookUserId).toBe(USER_ID);
    expect(bookId.value).toBe(BOOK_ID);
    const [workUserId, workBookId] = repository.findWork.mock.calls[0];
    expect(workUserId).toBe(USER_ID);
    expect(workBookId.value).toBe(BOOK_ID);
    const [authorUserId, authorBookId] = repository.findAuthor.mock.calls[0];
    expect(authorUserId).toBe(USER_ID);
    expect(authorBookId.value).toBe(BOOK_ID);
    const [tagUserId, tagBookId] = repository.findBookTag.mock.calls[0];
    expect(tagUserId).toBe(USER_ID);
    expect(tagBookId.value).toBe(BOOK_ID);
  });

  it("書籍IDが空の場合、例外になり、書籍も作品も著者もタグも問い合わせないこと", async () => {
    const repository = createRepository(BOOK, WORKS, AUTHORS, TAGS);
    const usecase = new GetBookUsecase(repository);

    await expect(usecase.execute({ userId: USER_ID, bookId: "" })).rejects.toThrow("書籍IDが設定されていません。");
    expect(repository.findBook).not.toHaveBeenCalled();
    expect(repository.findWork).not.toHaveBeenCalled();
    expect(repository.findAuthor).not.toHaveBeenCalled();
    expect(repository.findBookTag).not.toHaveBeenCalled();
  });
});
