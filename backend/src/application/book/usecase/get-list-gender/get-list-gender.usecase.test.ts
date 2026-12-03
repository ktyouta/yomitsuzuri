import { describe, it, expect, vi } from "vitest";
import { GetListGenderUsecase } from "..";
import type { GenderListItem, IGetListGenderRepository } from "../../../../domain";

const GENDERS: GenderListItem[] = [
  { id: 3, label: "その他" },
  { id: 1, label: "男性" },
];

function createRepository(genders: GenderListItem[]) {
  return {
    findGenderList: vi.fn<IGetListGenderRepository["findGenderList"]>().mockResolvedValue(genders),
  } satisfies IGetListGenderRepository;
}

describe("GetListGenderUsecase", () => {
  it("取得した性別一覧を受け取った順のまま返すこと", async () => {
    const usecase = new GetListGenderUsecase(createRepository(GENDERS));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: GENDERS });
  });

  it("性別が0件の場合、空の一覧を返すこと", async () => {
    const usecase = new GetListGenderUsecase(createRepository([]));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: [] });
  });
});
