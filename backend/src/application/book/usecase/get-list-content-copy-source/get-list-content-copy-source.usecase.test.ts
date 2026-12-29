import { describe, it, expect, vi } from "vitest";
import { GetListContentCopySourceUsecase } from "..";
import { UserId, type CopyWorkItem, type IGetListContentCopySourceRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";

const SOURCE_WORK: CopyWorkItem = {
  bookTitle: "テスト書籍",
  workId: "01BX5ZZKBKACTAV9WEVGEMMVS1",
  workTitle: "テスト作品",
  icon: "📕",
};

function createRepository(work: { id: string } | null, list: CopyWorkItem[], total: number) {
  return {
    findWork: vi.fn<IGetListContentCopySourceRepository["findWork"]>().mockResolvedValue(work),
    findSourceWorkList: vi.fn<IGetListContentCopySourceRepository["findSourceWorkList"]>().mockResolvedValue(list),
    countSourceWork: vi.fn<IGetListContentCopySourceRepository["countSourceWork"]>().mockResolvedValue(total),
  } satisfies IGetListContentCopySourceRepository;
}

describe("GetListContentCopySourceUsecase", () => {
  it("取得した一覧と全件数を返し、全件数から総ページ数を算出すること", async () => {
    const usecase = new GetListContentCopySourceUsecase(createRepository({ id: WORK_ID }, [SOURCE_WORK], 31));

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, query: { page: 1 } });

    expect(result._unsafeUnwrap().value).toEqual({
      list: [{ id: SOURCE_WORK.workId, title: "テスト作品", icon: "📕", bookTitle: "テスト書籍" }],
      total: 31,
      totalPages: 2,
    });
  });

  it("作品が0件の場合、空の一覧と総ページ数0を返すこと", async () => {
    const usecase = new GetListContentCopySourceUsecase(createRepository({ id: WORK_ID }, [], 0));

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, query: { page: 1 } });

    expect(result._unsafeUnwrap().value).toEqual({ list: [], total: 0, totalPages: 0 });
  });

  it("全件数が1ページの件数ちょうどの場合、総ページ数が1になること", async () => {
    const usecase = new GetListContentCopySourceUsecase(createRepository({ id: WORK_ID }, [SOURCE_WORK], 30));

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, query: { page: 1 } });

    expect(result._unsafeUnwrap().value.totalPages).toBe(1);
  });

  it("指定したユーザー・コピー先・検索条件と1ページ30件で一覧を問い合わせ、同じ検索条件で件数も問い合わせること", async () => {
    const repository = createRepository({ id: WORK_ID }, [], 0);
    const usecase = new GetListContentCopySourceUsecase(repository);

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, query: { keyword: "テスト", page: 2 } });

    const [workUserId, workId] = repository.findWork.mock.calls[0];
    expect(workUserId).toBe(USER_ID);
    expect(workId.value).toBe(WORK_ID);
    const [listUserId, listWorkId, query, pageSize] = repository.findSourceWorkList.mock.calls[0];
    expect(listUserId).toBe(USER_ID);
    expect(listWorkId.value).toBe(WORK_ID);
    expect(query.keyword).toBe("テスト");
    expect(query.page.value).toBe(2);
    expect(pageSize).toBe(30);
    expect(repository.countSourceWork).toHaveBeenCalledWith(USER_ID, listWorkId, query);
  });

  it.each([0, -1, 1.5, NaN])("ページ番号が%sの場合、1ページ目として一覧を問い合わせること", async (page) => {
    const repository = createRepository({ id: WORK_ID }, [], 0);
    const usecase = new GetListContentCopySourceUsecase(repository);

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, query: { page } });

    const [, , query] = repository.findSourceWorkList.mock.calls[0];
    expect(query.page.value).toBe(1);
  });

  it("コピー先の作品が取得できない場合、NOT_FOUND を返し、一覧も件数も問い合わせないこと", async () => {
    const repository = createRepository(null, [SOURCE_WORK], 1);
    const usecase = new GetListContentCopySourceUsecase(repository);

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, query: { page: 1 } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(repository.findSourceWorkList).not.toHaveBeenCalled();
    expect(repository.countSourceWork).not.toHaveBeenCalled();
  });

  it("作品IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const repository = createRepository({ id: WORK_ID }, [SOURCE_WORK], 1);
    const usecase = new GetListContentCopySourceUsecase(repository);

    await expect(usecase.execute({ userId: USER_ID, workId: "", query: { page: 1 } })).rejects.toThrow("作品IDが設定されていません。");
    expect(repository.findWork).not.toHaveBeenCalled();
    expect(repository.findSourceWorkList).not.toHaveBeenCalled();
    expect(repository.countSourceWork).not.toHaveBeenCalled();
  });
});
