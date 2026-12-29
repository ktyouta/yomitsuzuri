import { describe, expect, it } from "vitest";
import { GetListContentCopySourceResultDto } from "..";

describe("GetListContentCopySourceResultDto", () => {
  it("作品のID・作品名・アイコン・書籍名と、全件数・総ページ数を返すこと", () => {
    const dto = new GetListContentCopySourceResultDto([
      { bookTitle: "テスト書籍", workId: "01BX5ZZKBKACTAV9WEVGEMMVS1", workTitle: "テスト作品", icon: "📕" },
      { bookTitle: "テスト書籍", workId: "01BX5ZZKBKACTAV9WEVGEMMVS2", workTitle: "アイコンなし", icon: null },
    ], 32, 2);

    expect(dto.value).toEqual({
      list: [
        { id: "01BX5ZZKBKACTAV9WEVGEMMVS1", title: "テスト作品", icon: "📕", bookTitle: "テスト書籍" },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVS2", title: "アイコンなし", icon: null, bookTitle: "テスト書籍" },
      ],
      total: 32,
      totalPages: 2,
    });
  });
});
