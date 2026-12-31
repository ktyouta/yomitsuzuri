import { describe, it, expect } from "vitest";
import { GetListCharacterIconResultDto } from "..";
import type { CharacterIconListItem } from "../../../../domain";

describe("GetListCharacterIconResultDto", () => {
  it("登場人物アイコン一覧からDTOを生成でき、アイコンを受け取った順のまま返すこと", () => {
    const list: CharacterIconListItem[] = [
      { id: 7, emoji: "👻" },
      { id: 1, emoji: "👤" },
    ];

    const dto = new GetListCharacterIconResultDto(list);

    expect(dto.value).toEqual({
      // アイコンは受け取った順のまま返す（並びは Repository が決める）
      list: [
        { id: 7, emoji: "👻" },
        { id: 1, emoji: "👤" },
      ],
    });
  });

  it("アイコンが0件の場合、空の一覧を返すこと", () => {
    const dto = new GetListCharacterIconResultDto([]);

    expect(dto.value).toEqual({ list: [] });
  });
});
