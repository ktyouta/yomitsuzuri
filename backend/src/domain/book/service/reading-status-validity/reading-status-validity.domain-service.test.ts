import { describe, it, expect, vi } from "vitest";
import { ReadingStatusId, ReadingStatusValidityDomainService, type IReadingStatusValidityRepository } from "../../..";

function createRepository(readingStatus: ReadingStatusId | null) {
  return {
    findReadingStatus: vi.fn<IReadingStatusValidityRepository["findReadingStatus"]>().mockResolvedValue(readingStatus),
  } satisfies IReadingStatusValidityRepository;
}

describe("ReadingStatusValidityDomainService", () => {
  it("読書状況が見つかった場合、true を返すこと", async () => {
    const service = new ReadingStatusValidityDomainService(createRepository(ReadingStatusId.of(1)));

    expect(await service.isValid(ReadingStatusId.of(1))).toBe(true);
  });

  it("読書状況が見つからない場合、false を返すこと", async () => {
    const service = new ReadingStatusValidityDomainService(createRepository(null));

    expect(await service.isValid(ReadingStatusId.of(1))).toBe(false);
  });

  it("渡した読書状況IDで Repository に問い合わせること", async () => {
    const repository = createRepository(ReadingStatusId.of(3));
    const service = new ReadingStatusValidityDomainService(repository);
    const readingStatusId = ReadingStatusId.of(3);

    await service.isValid(readingStatusId);

    expect(repository.findReadingStatus).toHaveBeenCalledWith(readingStatusId);
  });
});
