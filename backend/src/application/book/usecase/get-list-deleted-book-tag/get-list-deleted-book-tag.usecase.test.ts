import { describe, it, expect, vi } from "vitest";
import { GetListDeletedBookTagUsecase } from "..";
import { UserId, type DeletedBookTagListItem, type IGetListDeletedBookTagRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");

const TAGS: DeletedBookTagListItem[] = [
  { id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" },
  { id: "01BX5ZZKBKACTAV9WEVGEMMVT0", name: "ミステリー" },
];

function createRepository(tags: DeletedBookTagListItem[]) {
  return {
    findDeletedBookTagList: vi.fn<IGetListDeletedBookTagRepository["findDeletedBookTagList"]>().mockResolvedValue(tags),
  } satisfies IGetListDeletedBookTagRepository;
}

describe("GetListDeletedBookTagUsecase", () => {
  it("取得したタグ一覧を受け取った順のまま返すこと", async () => {
    const usecase = new GetListDeletedBookTagUsecase(createRepository(TAGS));

    const result = await usecase.execute({ userId: USER_ID });

    expect(result.value).toEqual({ list: TAGS });
  });

  it("タグが0件の場合、空の一覧を返すこと", async () => {
    const usecase = new GetListDeletedBookTagUsecase(createRepository([]));

    const result = await usecase.execute({ userId: USER_ID });

    expect(result.value).toEqual({ list: [] });
  });

  it("指定したユーザーでタグ一覧を問い合わせること", async () => {
    const repository = createRepository(TAGS);
    const usecase = new GetListDeletedBookTagUsecase(repository);

    await usecase.execute({ userId: USER_ID });

    const [userId] = repository.findDeletedBookTagList.mock.calls[0];
    expect(userId).toBe(USER_ID);
  });
});
