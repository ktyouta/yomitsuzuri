import { describe, it, expect } from "vitest";
import { GetWordResultDto } from "..";
import type { WordDetail } from "../../../../domain";

const WORD: WordDetail = {
  id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
  workId: "01BX5ZZKBKACTAV9WEVGEMMVT1",
  workTitle: "どんどん橋、落ちた",
  text: "赤い封筒",
  memo: "犯人の手がかり？",
  page: 42,
  updatedAt: "2026-12-14T00:00:00.000Z",
  deleteFlg: false,
};

describe("GetWordResultDto", () => {
  it("気になるワードからDTOを生成できること", () => {
    const dto = new GetWordResultDto(WORD);

    expect(dto.value).toEqual({
      id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
      workId: "01BX5ZZKBKACTAV9WEVGEMMVT1",
      workTitle: "どんどん橋、落ちた",
      text: "赤い封筒",
      memo: "犯人の手がかり？",
      page: 42,
      updatedAt: "2026-12-14T00:00:00.000Z",
      deleteFlg: false,
    });
  });

  it("メモ・ページが未入力の場合、null のまま返すこと", () => {
    const dto = new GetWordResultDto({ ...WORD, memo: null, page: null });

    expect(dto.value.memo).toBeNull();
    expect(dto.value.page).toBeNull();
  });

  it("論理削除済みの気になるワードの場合、削除フラグを true のまま返すこと", () => {
    const dto = new GetWordResultDto({ ...WORD, deleteFlg: true });

    expect(dto.value.deleteFlg).toBe(true);
  });
});
