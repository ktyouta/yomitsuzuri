import { describe, it, expect, vi } from "vitest";
import { GetListIconUsecase } from "..";
import type { IconListItem, IGetListIconRepository } from "../../../../domain";

const ICONS: IconListItem[] = [
  { id: 9, emoji: "📚" },
  { id: 1, emoji: "📖" },
];

function createRepository(icons: IconListItem[]) {
  return {
    findIconList: vi.fn<IGetListIconRepository["findIconList"]>().mockResolvedValue(icons),
  } satisfies IGetListIconRepository;
}

describe("GetListIconUsecase", () => {
  it("取得したアイコン一覧を受け取った順のまま返すこと", async () => {
    const usecase = new GetListIconUsecase(createRepository(ICONS));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: ICONS });
  });

  it("アイコンが0件の場合、空の一覧を返すこと", async () => {
    const usecase = new GetListIconUsecase(createRepository([]));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: [] });
  });
});
