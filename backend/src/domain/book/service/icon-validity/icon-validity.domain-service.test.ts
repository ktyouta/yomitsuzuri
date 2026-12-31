import { describe, it, expect, vi } from "vitest";
import { IconId, IconValidityDomainService, type IIconValidityRepository } from "../../..";

function createRepository(icon: IconId | null) {
  return {
    findIcon: vi.fn<IIconValidityRepository["findIcon"]>().mockResolvedValue(icon),
  } satisfies IIconValidityRepository;
}

describe("IconValidityDomainService", () => {
  it("アイコンが見つかった場合、true を返すこと", async () => {
    const service = new IconValidityDomainService(createRepository(IconId.of(1)));

    expect(await service.isValid(IconId.of(1))).toBe(true);
  });

  it("アイコンが見つからない場合、false を返すこと", async () => {
    const service = new IconValidityDomainService(createRepository(null));

    expect(await service.isValid(IconId.of(1))).toBe(false);
  });

  it("渡したアイコンIDで Repository に問い合わせること", async () => {
    const repository = createRepository(IconId.of(2));
    const service = new IconValidityDomainService(repository);
    const iconId = IconId.of(2);

    await service.isValid(iconId);

    expect(repository.findIcon).toHaveBeenCalledWith(iconId);
  });
});
