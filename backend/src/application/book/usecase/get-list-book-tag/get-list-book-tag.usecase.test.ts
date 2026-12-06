import { describe, it, expect, vi } from "vitest";
import { GetListBookTagUsecase } from "..";
import { UserId, type BookTagListItem, type IGetListBookTagRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");

const TAGS: BookTagListItem[] = [
  { id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" },
  { id: "01BX5ZZKBKACTAV9WEVGEMMVT0", name: "ミステリー" },
];

function createRepository(tags: BookTagListItem[]) {
  return {
    findBookTagList: vi.fn<IGetListBookTagRepository["findBookTagList"]>().mockResolvedValue(tags),
  } satisfies IGetListBookTagRepository;
}

describe("GetListBookTagUsecase", () => {
  it("取得したタグ一覧を受け取った順のまま返すこと", async () => {
    const usecase = new GetListBookTagUsecase(createRepository(TAGS));

    const result = await usecase.execute({ userId: USER_ID });

    expect(result.value).toEqual({ list: TAGS });
  });

  it("タグが0件の場合、空の一覧を返すこと", async () => {
    const usecase = new GetListBookTagUsecase(createRepository([]));

    const result = await usecase.execute({ userId: USER_ID });

    expect(result.value).toEqual({ list: [] });
  });

  it("指定したユーザーでタグ一覧を問い合わせること", async () => {
    const repository = createRepository(TAGS);
    const usecase = new GetListBookTagUsecase(repository);

    await usecase.execute({ userId: USER_ID });

    const [userId] = repository.findBookTagList.mock.calls[0];
    expect(userId).toBe(USER_ID);
  });
});
