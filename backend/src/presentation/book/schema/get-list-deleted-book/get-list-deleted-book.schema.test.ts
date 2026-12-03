import { describe, expect, it } from "vitest";
import { TagName } from "../../../../domain";
import { GetListDeletedBookQuerySchema } from "..";

/**
 * 文字列→数値の変換と省略時の既定値のみを検証する（ページ番号として正しいかは値オブジェクトのテストで検証する）
 */
describe("GetListDeletedBookQuerySchema", () => {
  it("pageを省略した場合、1になること", () => {
    const result = GetListDeletedBookQuerySchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
    }
  });

  it("pageが数値文字列の場合、数値に変換されること", () => {
    const result = GetListDeletedBookQuerySchema.safeParse({ page: "2" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(2);
    }
  });

  it.each([["0", 0], ["1.5", 1.5], ["", 0]])("pageが「%s」の場合も判定せず、数値に変換して通すこと", (page, expected) => {
    const result = GetListDeletedBookQuerySchema.safeParse({ page });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(expected);
    }
  });

  it("keyword・日時・並び順を省略した場合、undefined になること", () => {
    const result = GetListDeletedBookQuerySchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.keyword).toBeUndefined();
      expect(result.data.createdAtFrom).toBeUndefined();
      expect(result.data.createdAtTo).toBeUndefined();
      expect(result.data.updatedAtFrom).toBeUndefined();
      expect(result.data.updatedAtTo).toBeUndefined();
      expect(result.data.sort).toBeUndefined();
    }
  });

  it("keyword・日時・並び順は判定せず、文字列のまま通すこと", () => {
    const query = {
      keyword: "テスト",
      createdAtFrom: "abc",
      createdAtTo: "2026-11-24",
      updatedAtFrom: "2026-11-19T15:00:00.000Z",
      updatedAtTo: "",
      sort: "abc",
    };
    const result = GetListDeletedBookQuerySchema.safeParse(query);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ ...query, page: 1 });
    }
  });

  it("tagsを省略した場合、undefined になること", () => {
    const result = GetListDeletedBookQuerySchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toBeUndefined();
    }
  });

  it("tagsは区切り文字で分けず、空の要素・前後の空白・上限文字数超過も判定せずに文字列のまま通すこと", () => {
    const tags = ` ミステリー ,,${"あ".repeat(TagName.NAME_MAX_LENGTH + 1)}`;
    const result = GetListDeletedBookQuerySchema.safeParse({ tags });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toBe(tags);
    }
  });

  it("pageが数値に変換できない場合も判定せず、NaN として通すこと", () => {
    const result = GetListDeletedBookQuerySchema.safeParse({ page: "abc" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBeNaN();
    }
  });
});
