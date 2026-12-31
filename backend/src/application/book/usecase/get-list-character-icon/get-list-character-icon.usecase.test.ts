import { describe, it, expect, vi } from "vitest";
import { GetListCharacterIconUsecase } from "..";
import type { CharacterIconListItem, IGetListCharacterIconRepository } from "../../../../domain";

const ICONS: CharacterIconListItem[] = [
  { id: 7, emoji: "👻" },
  { id: 1, emoji: "👤" },
];

function createRepository(icons: CharacterIconListItem[]) {
  return {
    findCharacterIconList: vi.fn<IGetListCharacterIconRepository["findCharacterIconList"]>().mockResolvedValue(icons),
  } satisfies IGetListCharacterIconRepository;
}

describe("GetListCharacterIconUsecase", () => {
  it("取得した登場人物アイコン一覧を受け取った順のまま返すこと", async () => {
    const usecase = new GetListCharacterIconUsecase(createRepository(ICONS));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: ICONS });
  });

  it("アイコンが0件の場合、空の一覧を返すこと", async () => {
    const usecase = new GetListCharacterIconUsecase(createRepository([]));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: [] });
  });
});
