import { describe, expect, it } from "vitest";
import { CreateCharacterSchema } from "..";

const VALID_BODY = {
  name: "石神哲哉",
  iconId: 2,
  age: "40代",
  genderId: 1,
  occupation: "数学教師",
  characteristic: "天才数学者",
  memo: "メモ",
};

/**
 * 型・構造のみを検証する（値の制約は値オブジェクトのテストで検証する）
 */
describe("CreateCharacterSchema", () => {
  it("名前・アイコンのみの場合、通ること", () => {
    const result = CreateCharacterSchema.safeParse({ name: "石神哲哉", iconId: 2 });
    expect(result.success).toBe(true);
  });

  it("全項目を指定した場合、通ること", () => {
    const result = CreateCharacterSchema.safeParse(VALID_BODY);
    expect(result.success).toBe(true);
  });

  it("名前・アイコン以外が null の場合、通ること", () => {
    const result = CreateCharacterSchema.safeParse({ name: "石神哲哉", iconId: 2, age: null, genderId: null, occupation: null, characteristic: null, memo: null });
    expect(result.success).toBe(true);
  });

  it("値の制約を満たさなくても、型が正しければ通ること（制約はドメインで判定する）", () => {
    const result = CreateCharacterSchema.safeParse({ ...VALID_BODY, name: "", iconId: 0, genderId: 0 });
    expect(result.success).toBe(true);
  });

  it("名前がない場合、エラーになること", () => {
    const result = CreateCharacterSchema.safeParse({ iconId: 2, age: "40代" });
    expect(result.success).toBe(false);
  });

  it("アイコンがない場合、エラーになること", () => {
    const result = CreateCharacterSchema.safeParse({ name: "石神哲哉", age: "40代" });
    expect(result.success).toBe(false);
  });

  it.each([
    { name: 1 },
    { iconId: "2" },
    { iconId: null },
    { age: 40 },
    { genderId: "1" },
    { occupation: 1 },
    { characteristic: 1 },
    { memo: 1 },
  ])("型が異なる場合（%j）、エラーになること", (override) => {
    const result = CreateCharacterSchema.safeParse({ ...VALID_BODY, ...override });
    expect(result.success).toBe(false);
  });
});
