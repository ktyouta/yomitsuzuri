import { describe, expect, it } from "vitest";
import { CopyWorkContentSchema } from "..";

const VALID_BODY = {
  sourceWorkId: "01BX5ZZKBKACTAV9WEVGEMMVS1",
  isCopyCharacter: true,
  isCopyCharacterRelation: true,
  isCopyWord: true,
  isCopyEvent: true,
};

/**
 * 型・構造のみを検証する（値の制約は値オブジェクト、コピーする種類の組み合わせは Usecase のテストで検証する）
 */
describe("CopyWorkContentSchema", () => {
  it("全項目を指定した場合、通ること", () => {
    const result = CopyWorkContentSchema.safeParse(VALID_BODY);
    expect(result.success).toBe(true);
  });

  it("値の制約を満たさなくても、型が正しければ通ること（制約はドメイン・Usecase で判定する）", () => {
    const result = CopyWorkContentSchema.safeParse({
      sourceWorkId: "",
      isCopyCharacter: false,
      isCopyCharacterRelation: false,
      isCopyWord: false,
      isCopyEvent: false,
    });
    expect(result.success).toBe(true);
  });

  it.each(["sourceWorkId", "isCopyCharacter", "isCopyCharacterRelation", "isCopyWord", "isCopyEvent"])("%s がない場合、エラーになること", (field) => {
    const result = CopyWorkContentSchema.safeParse({ ...VALID_BODY, [field]: undefined });
    expect(result.success).toBe(false);
  });

  it.each([
    { sourceWorkId: 1 },
    { sourceWorkId: null },
    { isCopyCharacter: "true" },
    { isCopyCharacterRelation: "true" },
    { isCopyWord: 1 },
    { isCopyEvent: null },
  ])("型が異なる場合（%j）、エラーになること", (override) => {
    const result = CopyWorkContentSchema.safeParse({ ...VALID_BODY, ...override });
    expect(result.success).toBe(false);
  });
});
