import { describe, it, expect } from "vitest";
import { GetListIconResultDto } from "..";
import type { IconListItem } from "../../../../domain";

describe("GetListIconResultDto", () => {
  it("アイコン一覧からDTOを生成でき、アイコンを受け取った順のまま返すこと", () => {
    const list: IconListItem[] = [
      { id: 9, emoji: "📚" },
      { id: 1, emoji: "📖" },
    ];

    const dto = new GetListIconResultDto(list);

    expect(dto.value).toEqual({
      // アイコンは受け取った順のまま返す（並びは Repository が決める）
      list: [
        { id: 9, emoji: "📚" },
        { id: 1, emoji: "📖" },
      ],
    });
  });

  it("アイコンが0件の場合、空の一覧を返すこと", () => {
    const dto = new GetListIconResultDto([]);

    expect(dto.value).toEqual({ list: [] });
  });
});
