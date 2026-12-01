import { describe, it, expect } from "vitest";
import { GetListTagResultDto } from "..";
import type { TagListItem } from "../../../../domain";

describe("GetListTagResultDto", () => {
  it("タグ一覧からDTOを生成でき、タグを受け取った順のまま返すこと", () => {
    const list: TagListItem[] = [
      { id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" },
      { id: "01BX5ZZKBKACTAV9WEVGEMMVT0", name: "ミステリー" },
    ];

    const dto = new GetListTagResultDto(list);

    expect(dto.value).toEqual({
      // タグは受け取った順のまま返す（並びは Repository が決める）
      list: [
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT1", name: "本格" },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT0", name: "ミステリー" },
      ],
    });
  });

  it("タグが0件の場合、空の一覧を返すこと", () => {
    const dto = new GetListTagResultDto([]);

    expect(dto.value).toEqual({ list: [] });
  });
});
