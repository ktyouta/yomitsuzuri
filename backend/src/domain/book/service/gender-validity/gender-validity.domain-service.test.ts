import { describe, it, expect, vi } from "vitest";
import { GenderId, GenderValidityDomainService, type IGenderValidityRepository } from "../../..";

function createRepository(gender: GenderId | null) {
  return {
    findGender: vi.fn<IGenderValidityRepository["findGender"]>().mockResolvedValue(gender),
  } satisfies IGenderValidityRepository;
}

describe("GenderValidityDomainService", () => {
  it("性別が見つかった場合、true を返すこと", async () => {
    const service = new GenderValidityDomainService(createRepository(GenderId.of(1)));

    expect(await service.isValid(GenderId.of(1))).toBe(true);
  });

  it("性別が見つからない場合、false を返すこと", async () => {
    const service = new GenderValidityDomainService(createRepository(null));

    expect(await service.isValid(GenderId.of(1))).toBe(false);
  });

  it("渡した性別IDで Repository に問い合わせること", async () => {
    const repository = createRepository(GenderId.of(2));
    const service = new GenderValidityDomainService(repository);
    const genderId = GenderId.of(2);

    await service.isValid(genderId);

    expect(repository.findGender).toHaveBeenCalledWith(genderId);
  });

  it("性別が未入力の場合、Repository に問い合わせず true を返すこと", async () => {
    const repository = createRepository(null);
    const service = new GenderValidityDomainService(repository);

    expect(await service.isValid(GenderId.of(null))).toBe(true);
    expect(repository.findGender).not.toHaveBeenCalled();
  });
});
