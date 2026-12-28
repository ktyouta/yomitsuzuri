import { describe, it, expect, vi } from "vitest";
import { CopyWorkContentUsecase } from "..";
import { CharacterAggregate, CharacterRelationAggregate, EventTimelineAggregate, UserId, WordAggregate, WorkId, type ICopyWorkContentRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const SOURCE_WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS1";

const BODY = {
  sourceWorkId: SOURCE_WORK_ID,
  isCopyCharacter: true,
  isCopyCharacterRelation: false,
  isCopyWord: true,
  isCopyEvent: true,
};

type Options = {
  workExists?: boolean;
  sourceWorkExists?: boolean;
};

function createUsecase({ workExists = true, sourceWorkExists = true }: Options = {}) {
  const copyWorkContentRepository = {
    findWork: vi.fn<ICopyWorkContentRepository["findWork"]>().mockResolvedValue(workExists ? { id: WORK_ID } : null),
    findSourceWork: vi.fn<ICopyWorkContentRepository["findSourceWork"]>().mockResolvedValue(sourceWorkExists ? { id: SOURCE_WORK_ID } : null),
    findWorkCharacters: vi.fn<ICopyWorkContentRepository["findWorkCharacters"]>().mockImplementation(async () => CharacterAggregate.reconstruct({ workId: WorkId.of(WORK_ID), characters: [] })),
    findSourceWorkCharacters: vi.fn<ICopyWorkContentRepository["findSourceWorkCharacters"]>().mockResolvedValue([]),
    findWorkCharacterRelations: vi.fn<ICopyWorkContentRepository["findWorkCharacterRelations"]>().mockImplementation(async () => CharacterRelationAggregate.reconstruct({ workId: WorkId.of(WORK_ID), relations: [] })),
    findSourceWorkCharacterRelations: vi.fn<ICopyWorkContentRepository["findSourceWorkCharacterRelations"]>().mockResolvedValue([]),
    findWorkWords: vi.fn<ICopyWorkContentRepository["findWorkWords"]>().mockImplementation(async () => WordAggregate.reconstruct({ workId: WorkId.of(WORK_ID), words: [] })),
    findSourceWorkWords: vi.fn<ICopyWorkContentRepository["findSourceWorkWords"]>().mockResolvedValue([]),
    findWorkEvents: vi.fn<ICopyWorkContentRepository["findWorkEvents"]>().mockImplementation(async () => EventTimelineAggregate.reconstruct({ workId: WorkId.of(WORK_ID), events: [] })),
    findSourceWorkEvents: vi.fn<ICopyWorkContentRepository["findSourceWorkEvents"]>().mockResolvedValue([]),
    copyWorkContent: vi.fn<ICopyWorkContentRepository["copyWorkContent"]>().mockResolvedValue(),
  } satisfies ICopyWorkContentRepository;

  const usecase = new CopyWorkContentUsecase(copyWorkContentRepository);

  return { usecase, copyWorkContentRepository };
}

describe("CopyWorkContentUsecase", () => {
  it("コピーする種類を1つも指定しない場合、NO_COPY_TARGET を返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyCharacter: false, isCopyWord: false, isCopyEvent: false } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NO_COPY_TARGET" });
    expect(copyWorkContentRepository.findWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.copyWorkContent).not.toHaveBeenCalled();
  });

  it("コピー元にコピー先と同じ作品を指定した場合、SAME_SOURCE_WORK を返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, sourceWorkId: WORK_ID } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "SAME_SOURCE_WORK" });
    expect(copyWorkContentRepository.findWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkWords).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkEvents).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.copyWorkContent).not.toHaveBeenCalled();
  });

  it("コピー先の作品が取得できない場合、NOT_FOUND を返し、コピー元の作品・内容を問い合わせず保存しないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase({ workExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(copyWorkContentRepository.findSourceWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkWords).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkEvents).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.copyWorkContent).not.toHaveBeenCalled();
  });

  it("コピー元の作品が取得できない場合、NOT_FOUND_SOURCE_WORK を返し、内容を問い合わせず保存しないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase({ sourceWorkExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND_SOURCE_WORK" });
    expect(copyWorkContentRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkWords).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkEvents).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.copyWorkContent).not.toHaveBeenCalled();
  });

  it("指定したユーザー・作品IDでコピー先とコピー元の作品を問い合わせること", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    const [workUserId, workId] = copyWorkContentRepository.findWork.mock.calls[0] ?? [];
    expect(workUserId).toBe(USER_ID);
    expect(workId?.value).toBe(WORK_ID);
    const [sourceUserId, sourceWorkId] = copyWorkContentRepository.findSourceWork.mock.calls[0] ?? [];
    expect(sourceUserId).toBe(USER_ID);
    expect(sourceWorkId?.value).toBe(SOURCE_WORK_ID);
  });

  it("登場人物をコピーする場合、コピー先とコピー元の作品の登場人物を問い合わせること", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyWord: false, isCopyEvent: false } });

    expect(result.isOk()).toBe(true);
    const [workUserId, workId] = copyWorkContentRepository.findWorkCharacters.mock.calls[0] ?? [];
    expect(workUserId).toBe(USER_ID);
    expect(workId?.value).toBe(WORK_ID);
    const [sourceUserId, sourceWorkId] = copyWorkContentRepository.findSourceWorkCharacters.mock.calls[0] ?? [];
    expect(sourceUserId).toBe(USER_ID);
    expect(sourceWorkId?.value).toBe(SOURCE_WORK_ID);
    expect(copyWorkContentRepository.findWorkWords).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWorkWords).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkEvents).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWorkEvents).not.toHaveBeenCalled();
  });

  it("気になるワードをコピーする場合、コピー先とコピー元の作品の気になるワードを問い合わせること", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyCharacter: false, isCopyEvent: false } });

    expect(result.isOk()).toBe(true);
    const [workUserId, workId] = copyWorkContentRepository.findWorkWords.mock.calls[0] ?? [];
    expect(workUserId).toBe(USER_ID);
    expect(workId?.value).toBe(WORK_ID);
    const [sourceUserId, sourceWorkId] = copyWorkContentRepository.findSourceWorkWords.mock.calls[0] ?? [];
    expect(sourceUserId).toBe(USER_ID);
    expect(sourceWorkId?.value).toBe(SOURCE_WORK_ID);
    expect(copyWorkContentRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWorkCharacters).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkEvents).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWorkEvents).not.toHaveBeenCalled();
  });

  it("出来事をコピーする場合、コピー先とコピー元の作品の出来事を問い合わせること", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyCharacter: false, isCopyWord: false } });

    expect(result.isOk()).toBe(true);
    const [workUserId, workId] = copyWorkContentRepository.findWorkEvents.mock.calls[0] ?? [];
    expect(workUserId).toBe(USER_ID);
    expect(workId?.value).toBe(WORK_ID);
    const [sourceUserId, sourceWorkId] = copyWorkContentRepository.findSourceWorkEvents.mock.calls[0] ?? [];
    expect(sourceUserId).toBe(USER_ID);
    expect(sourceWorkId?.value).toBe(SOURCE_WORK_ID);
    expect(copyWorkContentRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWorkCharacters).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findWorkWords).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWorkWords).not.toHaveBeenCalled();
  });

  it("作品IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, workId: "", body: BODY })).rejects.toThrow("作品IDが設定されていません。");
    expect(copyWorkContentRepository.findWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWork).not.toHaveBeenCalled();
  });

  it("コピー元の作品IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, sourceWorkId: "" } })).rejects.toThrow("作品IDが設定されていません。");
    expect(copyWorkContentRepository.findWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWork).not.toHaveBeenCalled();
  });
});
