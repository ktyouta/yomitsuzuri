import { describe, it, expect } from "vitest";
import { GetListCharacterResultDto } from "..";
import type { CharacterListItem } from "../../../../domain";

describe("GetListCharacterResultDto", () => {
  it("登場人物一覧からDTOを生成できること", () => {
    const list: CharacterListItem[] = [
      {
        id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
        name: "石神哲哉",
        icon: "👨‍💼",
        age: "40代",
        occupation: null,
        updatedAt: "2026-10-01T00:00:00.000Z",
        deleteFlg: true,
      },
    ];

    const dto = new GetListCharacterResultDto(list);

    expect(dto.value).toEqual({
      list: [
        {
          id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
          name: "石神哲哉",
          icon: "👨‍💼",
          age: "40代",
          occupation: null,
          updatedAt: "2026-10-01T00:00:00.000Z",
          deleteFlg: true,
        },
      ],
    });
  });

  it("アイコンが論理削除済みで null の場合、null のまま返すこと", () => {
    const dto = new GetListCharacterResultDto([
      {
        id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
        name: "石神哲哉",
        icon: null,
        age: null,
        occupation: null,
        updatedAt: "2026-10-01T00:00:00.000Z",
        deleteFlg: false,
      },
    ]);

    expect(dto.value.list[0].icon).toBeNull();
  });
});
