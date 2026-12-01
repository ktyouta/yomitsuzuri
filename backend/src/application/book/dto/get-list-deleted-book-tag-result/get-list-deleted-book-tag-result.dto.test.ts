import { describe, it, expect } from "vitest";
import { GetListDeletedBookTagResultDto } from "..";
import type { DeletedBookTagListItem } from "../../../../domain";

describe("GetListDeletedBookTagResultDto", () => {
  it("タグ一覧からDTOを生成でき、タグを受け取った順のまま返すこと", () => {
    const list: DeletedBookTagListItem[] = [
      { id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" },
      { id: "01BX5ZZKBKACTAV9WEVGEMMVT0", name: "ミステリー" },
    ];

    const dto = new GetListDeletedBookTagResultDto(list);

    expect(dto.value).toEqual({
      // タグは受け取った順のまま返す（並びは Repository が決める）
      list: [
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT0", name: "ミステリー" },
      ],
    });
  });

  it("タグが0件の場合、空の一覧を返すこと", () => {
    const dto = new GetListDeletedBookTagResultDto([]);

    expect(dto.value).toEqual({ list: [] });
  });
});
