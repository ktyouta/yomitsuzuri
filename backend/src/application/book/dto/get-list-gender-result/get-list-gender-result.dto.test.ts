import { describe, it, expect } from "vitest";
import { GetListGenderResultDto } from "..";
import type { GenderListItem } from "../../../../domain";

describe("GetListGenderResultDto", () => {
  it("性別一覧からDTOを生成でき、性別を受け取った順のまま返すこと", () => {
    const list: GenderListItem[] = [
      { id: 3, label: "その他" },
      { id: 1, label: "男性" },
    ];

    const dto = new GetListGenderResultDto(list);

    expect(dto.value).toEqual({
      // 性別は受け取った順のまま返す（並びは Repository が決める）
      list: [
        { id: 3, label: "その他" },
        { id: 1, label: "男性" },
      ],
    });
  });

  it("性別が0件の場合、空の一覧を返すこと", () => {
    const dto = new GetListGenderResultDto([]);

    expect(dto.value).toEqual({ list: [] });
  });
});
