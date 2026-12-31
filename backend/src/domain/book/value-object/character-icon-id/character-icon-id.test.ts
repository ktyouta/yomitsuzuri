import { describe, it, expect } from "vitest";
import { CharacterIconId } from "../../..";

describe("CharacterIconId", () => {
  describe("create", () => {
    it.each([CharacterIconId.MIN_VALUE, 10])("%s で生成できること", (iconId) => {
      expect(CharacterIconId.create(iconId)._unsafeUnwrap().value).toBe(iconId);
    });

    it.each([0, -1, 1.5, NaN])("%s の場合、CHARACTER_ICON_ID_INVALID を返すこと", (iconId) => {
      expect(CharacterIconId.create(iconId)._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_ICON_ID_INVALID" });
    });
  });

  describe("of", () => {
    it("制約を満たす値で生成できること", () => {
      expect(CharacterIconId.of(1).value).toBe(1);
    });

    it("制約を満たさない値の場合は throw すること", () => {
      expect(() => CharacterIconId.of(0)).toThrow();
    });
  });
});
