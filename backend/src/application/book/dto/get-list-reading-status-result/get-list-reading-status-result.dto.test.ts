import { describe, it, expect } from "vitest";
import { GetListReadingStatusResultDto } from "..";
import type { ReadingStatusListItem } from "../../../../domain";

describe("GetListReadingStatusResultDto", () => {
  it("読書状況一覧からDTOを生成でき、読書状況を受け取った順のまま返すこと", () => {
    const list: ReadingStatusListItem[] = [
      { id: 3, label: "読了" },
      { id: 1, label: "未読" },
    ];

    const dto = new GetListReadingStatusResultDto(list);

    expect(dto.value).toEqual({
      // 読書状況は受け取った順のまま返す（並びは Repository が決める）
      list: [
        { id: 3, label: "読了" },
        { id: 1, label: "未読" },
      ],
    });
  });

  it("読書状況が0件の場合、空の一覧を返すこと", () => {
    const dto = new GetListReadingStatusResultDto([]);

    expect(dto.value).toEqual({ list: [] });
  });
});
