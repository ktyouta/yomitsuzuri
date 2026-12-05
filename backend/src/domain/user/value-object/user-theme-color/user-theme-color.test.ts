import { describe, it, expect } from "vitest";
import { UserThemeColor } from "../../..";

describe("UserThemeColor", () => {
  describe("create", () => {
    it.each(["indigo", "green", "teal", "wine", "plum", "gold"])("%s で生成できること", (themeColor) => {
      expect(UserThemeColor.create(themeColor)._unsafeUnwrap().value).toBe(themeColor);
    });

    it.each(["", "red", "dark", "Indigo", " indigo"])("選択できる色でない場合（「%s」）、USER_THEME_COLOR_INVALID を返すこと", (themeColor) => {
      expect(UserThemeColor.create(themeColor)._unsafeUnwrapErr()).toEqual({ type: "USER_THEME_COLOR_INVALID" });
    });
  });

  describe("of", () => {
    it("制約を満たす値で生成できること", () => {
      expect(UserThemeColor.of("green").value).toBe("green");
    });

    it("制約を満たさない値の場合は throw すること", () => {
      expect(() => UserThemeColor.of("red")).toThrow("テーマカラーが不正です。type:USER_THEME_COLOR_INVALID themeColor:red");
    });
  });

  describe("initial", () => {
    it("藍（indigo）で生成されること", () => {
      expect(UserThemeColor.initial().value).toBe("indigo");
    });
  });
});
