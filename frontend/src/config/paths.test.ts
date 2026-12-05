import { describe, expect, test } from "vitest";
import { paths } from "./paths";

describe("paths.login.getRedirectTo", () => {

    test.each([
        ["/books", "/books"],
        ["/books?page=2#top", "/books?page=2#top"],
    ])("アプリ内のパス %s はそのまま返すこと", (redirectTo, expected) => {
        expect(paths.login.getRedirectTo(new URLSearchParams({ redirectTo }))).toBe(expected);
    });

    test.each([
        "https://evil.example",
        "//evil.example/x",
        "/\\evil.example",
        "/\t/evil.example",
        "/.//evil.example",
        "javascript:alert(1)",
        "books",
        "",
    ])("アプリ内のパスでない %j はホームを返すこと", (redirectTo) => {
        expect(paths.login.getRedirectTo(new URLSearchParams({ redirectTo }))).toBe("/");
    });

    test("指定がない場合はホームを返すこと", () => {
        expect(paths.login.getRedirectTo(new URLSearchParams())).toBe("/");
    });
});
