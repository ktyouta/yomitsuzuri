import { describe, it, expect, vi } from "vitest";
import { CharacterIconId, CharacterIconValidityDomainService, type ICharacterIconValidityRepository } from "../../..";

function createRepository(icon: CharacterIconId | null) {
  return {
    findCharacterIcon: vi.fn<ICharacterIconValidityRepository["findCharacterIcon"]>().mockResolvedValue(icon),
  } satisfies ICharacterIconValidityRepository;
}

describe("CharacterIconValidityDomainService", () => {
  it("アイコンが見つかった場合、true を返すこと", async () => {
    const service = new CharacterIconValidityDomainService(createRepository(CharacterIconId.of(1)));

    expect(await service.isValid(CharacterIconId.of(1))).toBe(true);
  });

  it("アイコンが見つからない場合、false を返すこと", async () => {
    const service = new CharacterIconValidityDomainService(createRepository(null));

    expect(await service.isValid(CharacterIconId.of(1))).toBe(false);
  });

  it("渡した登場人物アイコンIDで Repository に問い合わせること", async () => {
    const repository = createRepository(CharacterIconId.of(2));
    const service = new CharacterIconValidityDomainService(repository);
    const iconId = CharacterIconId.of(2);

    await service.isValid(iconId);

    expect(repository.findCharacterIcon).toHaveBeenCalledWith(iconId);
  });
});
