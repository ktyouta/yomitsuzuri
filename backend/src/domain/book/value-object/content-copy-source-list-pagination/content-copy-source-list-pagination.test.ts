import { describe, it, expect } from "vitest";
import { ContentCopySourceListPagination } from "../../..";

describe("ContentCopySourceListPagination", () => {
  describe("FIRST", () => {
    it("MIN_PAGE のページ番号を保持すること", () => {
      expect(ContentCopySourceListPagination.FIRST.value).toBe(ContentCopySourceListPagination.MIN_PAGE);
    });
  });

  describe("create", () => {
    it("1以上の整数の場合、指定したページ番号を保持すること", () => {
      expect(ContentCopySourceListPagination.create(2)._unsafeUnwrap().value).toBe(2);
    });

    it.each([0, -1, 1.5, NaN])("page=%s の場合、CONTENT_COPY_SOURCE_LIST_PAGE_INVALID を最小値とともに返すこと", (page) => {
      expect(ContentCopySourceListPagination.create(page)._unsafeUnwrapErr()).toEqual({
        type: "CONTENT_COPY_SOURCE_LIST_PAGE_INVALID",
        min: ContentCopySourceListPagination.MIN_PAGE,
      });
    });
  });
});
