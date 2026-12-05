import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { isDateString, toUtcStartOfDay, toUtcStartOfNextDay } from "./date-util";

// 利用者の時間を日本時間に固定し、UTC への変換結果を確かめる
const ORIGINAL_TZ = process.env.TZ;

beforeEach(() => {
    process.env.TZ = "Asia/Tokyo";
});

afterEach(() => {
    process.env.TZ = ORIGINAL_TZ;
});

describe("isDateString", () => {

    test.each(["2026-12-05", "2024-02-29", "0099-01-01"])("%s は日付として正しいこと", (value) => {
        expect(isDateString(value)).toBe(true);
    });

    test.each([
        "2026-02-30",
        "2025-02-29",
        "2026-13-01",
        "2026-00-10",
        "2026-12-5",
        "2026/12/05",
        "20261205",
        " 2026-12-05",
        "abc",
        "",
    ])("%j は日付として正しくないこと", (value) => {
        expect(isDateString(value)).toBe(false);
    });
});

describe("toUtcStartOfDay", () => {

    test("利用者の時間のその日の 0:00 を UTC の日時で返すこと", () => {
        expect(toUtcStartOfDay("2026-12-05")).toBe("2026-12-04T15:00:00.000Z");
    });

    test.each(["2026-02-30", "2026/12/05", ""])("日付として正しくない %j は null を返すこと", (value) => {
        expect(toUtcStartOfDay(value)).toBeNull();
    });
});

describe("toUtcStartOfNextDay", () => {

    test("利用者の時間の翌日の 0:00 を UTC の日時で返すこと", () => {
        expect(toUtcStartOfNextDay("2026-12-05")).toBe("2026-12-05T15:00:00.000Z");
    });

    test("月末・年末は翌月・翌年の 0:00 を返すこと", () => {
        expect(toUtcStartOfNextDay("2026-02-28")).toBe("2026-02-28T15:00:00.000Z");
        expect(toUtcStartOfNextDay("2026-12-31")).toBe("2026-12-31T15:00:00.000Z");
    });

    test.each(["2026-02-30", "2026/12/05", ""])("日付として正しくない %j は null を返すこと", (value) => {
        expect(toUtcStartOfNextDay(value)).toBeNull();
    });
});
