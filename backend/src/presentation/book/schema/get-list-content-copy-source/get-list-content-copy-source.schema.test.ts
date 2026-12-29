import { describe, expect, it } from "vitest";
import { GetListContentCopySourceQuerySchema } from "..";

/**
 * 文字列→数値の変換と省略時の既定値のみを検証する（ページ番号として正しいかは値オブジェクトのテストで検証する）
 */
describe("GetListContentCopySourceQuerySchema", () => {
  it("省略した場合、pageは1、keywordは undefined になること", () => {
    const result = GetListContentCopySourceQuerySchema.parse({});
    expect(result.page).toBe(1);
    expect(result.keyword).toBeUndefined();
  });

  it.each([["2", 2], ["0", 0], ["1.5", 1.5], ["abc", NaN]])("pageが「%s」の場合、判定せず数値に変換して通すこと", (page, expected) => {
    expect(GetListContentCopySourceQuerySchema.parse({ page }).page).toBe(expected);
  });

  it.each(["テスト", ""])("keywordが「%s」の場合、判定せず文字列のまま通すこと", (keyword) => {
    expect(GetListContentCopySourceQuerySchema.parse({ keyword }).keyword).toBe(keyword);
  });
});
