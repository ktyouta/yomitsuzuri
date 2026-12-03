import { describe, it, expect, vi } from "vitest";
import { GetListReadingStatusUsecase } from "..";
import type { IGetListReadingStatusRepository, ReadingStatusListItem } from "../../../../domain";

const READING_STATUSES: ReadingStatusListItem[] = [
  { id: 3, label: "読了" },
  { id: 1, label: "未読" },
];

function createRepository(readingStatuses: ReadingStatusListItem[]) {
  return {
    findReadingStatusList: vi.fn<IGetListReadingStatusRepository["findReadingStatusList"]>().mockResolvedValue(readingStatuses),
  } satisfies IGetListReadingStatusRepository;
}

describe("GetListReadingStatusUsecase", () => {
  it("取得した読書状況一覧を受け取った順のまま返すこと", async () => {
    const usecase = new GetListReadingStatusUsecase(createRepository(READING_STATUSES));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: READING_STATUSES });
  });

  it("読書状況が0件の場合、空の一覧を返すこと", async () => {
    const usecase = new GetListReadingStatusUsecase(createRepository([]));

    const result = await usecase.execute();

    expect(result.value).toEqual({ list: [] });
  });
});
