import { describe, it, expect, vi } from "vitest";
import { CopyWorkContentUsecase } from "..";
import { CharacterAge, CharacterAggregate, CharacterCharacteristic, CharacterEntity, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, CharacterRelationAggregate, CharacterRelationEntity, CharacterRelationId, CharacterRelationName, EventContent, EventEntity, EventId, EventOccurredTiming, EventSortOrder, EventTimelineAggregate, GenderId, UserId, WordAggregate, WordEntity, WordId, WordMemo, WordPage, WordText, WorkId, type ICopyWorkContentRepository } from "../../../../domain";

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

const CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVT0";
const SOURCE_CHARACTER_ID_1 = "01BX5ZZKBKACTAV9WEVGEMMVT1";
const SOURCE_CHARACTER_ID_2 = "01BX5ZZKBKACTAV9WEVGEMMVT2";
const SOURCE_RELATION_ID = "01BX5ZZKBKACTAV9WEVGEMMVR1";
const WORD_ID = "01BX5ZZKBKACTAV9WEVGEMMVW0";
const SOURCE_WORD_ID_1 = "01BX5ZZKBKACTAV9WEVGEMMVW1";
const SOURCE_WORD_ID_2 = "01BX5ZZKBKACTAV9WEVGEMMVW2";
const EVENT_ID = "01BX5ZZKBKACTAV9WEVGEMMVX0";
const SOURCE_EVENT_ID = "01BX5ZZKBKACTAV9WEVGEMMVX1";

function createCharacter(id: string, workId: string, name: string) {
  return CharacterEntity.reconstruct({
    id: CharacterId.of(id),
    workId: WorkId.of(workId),
    name: CharacterName.of(name),
    iconId: CharacterIconId.of(2),
    age: CharacterAge.of(null),
    genderId: GenderId.of(null),
    occupation: CharacterOccupation.of(null),
    characteristic: CharacterCharacteristic.of(null),
    memo: CharacterMemo.of(null),
    deleteFlg: false,
  });
}

function createWord(id: string, workId: string, text: string) {
  return WordEntity.reconstruct({
    id: WordId.of(id),
    workId: WorkId.of(workId),
    text: WordText.of(text),
    memo: WordMemo.of(null),
    page: WordPage.of(null),
    deleteFlg: false,
  });
}

function createEvent(id: string, workId: string, content: string, sortOrder: number) {
  return EventEntity.reconstruct({
    id: EventId.of(id),
    workId: WorkId.of(workId),
    occurredTiming: EventOccurredTiming.of(null),
    content: EventContent.of(content),
    sortOrder: EventSortOrder.of(sortOrder),
    deleteFlg: false,
  });
}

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

  it.each([
    { name: "人物関係だけを指定した場合", isCopyWord: false, isCopyEvent: false },
    { name: "人物関係と、登場人物以外の種類を指定した場合", isCopyWord: true, isCopyEvent: true },
  ])("$name、CHARACTER_COPY_REQUIRED を返し、DB を問い合わせず保存しないこと", async ({ isCopyWord, isCopyEvent }) => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyCharacter: false, isCopyCharacterRelation: true, isCopyWord, isCopyEvent } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_COPY_REQUIRED" });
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

  it("人物関係をコピーする場合、コピー先とコピー元の作品の人物関係を問い合わせること", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyCharacterRelation: true } });

    expect(result.isOk()).toBe(true);
    const [workUserId, workId] = copyWorkContentRepository.findWorkCharacterRelations.mock.calls[0] ?? [];
    expect(workUserId).toBe(USER_ID);
    expect(workId?.value).toBe(WORK_ID);
    const [sourceUserId, sourceWorkId] = copyWorkContentRepository.findSourceWorkCharacterRelations.mock.calls[0] ?? [];
    expect(sourceUserId).toBe(USER_ID);
    expect(sourceWorkId?.value).toBe(SOURCE_WORK_ID);
  });

  it("人物関係のコピーを指定しない場合、人物関係を問い合わせないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result.isOk()).toBe(true);
    expect(copyWorkContentRepository.findWorkCharacterRelations).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWorkCharacterRelations).not.toHaveBeenCalled();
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

  it("コピーした内容と時系列順をずらした既存の出来事を1回で保存し、コピーしたものとコピーしなかったものを返すこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();
    copyWorkContentRepository.findWorkCharacters.mockResolvedValue(CharacterAggregate.reconstruct({
      workId: WorkId.of(WORK_ID),
      characters: [createCharacter(CHARACTER_ID, WORK_ID, "太郎")],
    }));
    copyWorkContentRepository.findSourceWorkCharacters.mockResolvedValue([
      createCharacter(SOURCE_CHARACTER_ID_1, SOURCE_WORK_ID, "太郎"),
      createCharacter(SOURCE_CHARACTER_ID_2, SOURCE_WORK_ID, "花子"),
    ]);
    copyWorkContentRepository.findSourceWorkCharacterRelations.mockResolvedValue([
      CharacterRelationEntity.reconstruct({
        id: CharacterRelationId.of(SOURCE_RELATION_ID),
        workId: WorkId.of(SOURCE_WORK_ID),
        characterId: CharacterId.of(SOURCE_CHARACTER_ID_1),
        targetCharacterId: CharacterId.of(SOURCE_CHARACTER_ID_2),
        relationName: CharacterRelationName.of("兄"),
        deleteFlg: false,
      }),
    ]);
    copyWorkContentRepository.findWorkWords.mockResolvedValue(WordAggregate.reconstruct({
      workId: WorkId.of(WORK_ID),
      words: [createWord(WORD_ID, WORK_ID, "赤い手帳")],
    }));
    copyWorkContentRepository.findSourceWorkWords.mockResolvedValue([
      createWord(SOURCE_WORD_ID_1, SOURCE_WORK_ID, "赤い手帳"),
      createWord(SOURCE_WORD_ID_2, SOURCE_WORK_ID, "青い封筒"),
    ]);
    copyWorkContentRepository.findWorkEvents.mockResolvedValue(EventTimelineAggregate.reconstruct({
      workId: WorkId.of(WORK_ID),
      events: [createEvent(EVENT_ID, WORK_ID, "犯人が自首する", 1)],
    }));
    copyWorkContentRepository.findSourceWorkEvents.mockResolvedValue([
      createEvent(SOURCE_EVENT_ID, SOURCE_WORK_ID, "死体が発見される", 1),
    ]);

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyCharacterRelation: true } });

    // 保存する内容
    expect(copyWorkContentRepository.copyWorkContent).toHaveBeenCalledTimes(1);
    const [saved] = copyWorkContentRepository.copyWorkContent.mock.calls[0] ?? [];
    expect(saved?.characterCopied?.map((character) => character.toSnapshot())).toEqual([
      expect.objectContaining({ workId: WORK_ID, name: "花子" }),
    ]);
    const copiedCharacterId = saved?.characterCopied?.[0]?.id.value;
    expect(saved?.characterRelationCopied?.map((relation) => relation.toSnapshot())).toEqual([
      expect.objectContaining({ workId: WORK_ID, characterId: CHARACTER_ID, targetCharacterId: copiedCharacterId, relationName: "兄" }),
    ]);
    expect(saved?.wordCopied?.map((word) => word.toSnapshot())).toEqual([
      expect.objectContaining({ workId: WORK_ID, text: "青い封筒" }),
    ]);
    expect(saved?.eventCopied?.map((event) => event.toSnapshot())).toEqual([
      expect.objectContaining({ workId: WORK_ID, content: "死体が発見される", sortOrder: 1 }),
    ]);
    expect(saved?.eventShifted?.map((event) => event.toSnapshot())).toEqual([
      createEvent(EVENT_ID, WORK_ID, "犯人が自首する", 2).toSnapshot(),
    ]);

    // 返す内容（保存したものと同じ ID を返す）
    const { characters, characterRelations, words, events } = result._unsafeUnwrap().value;
    expect(characters.copied.map((character) => character.id)).toEqual([copiedCharacterId]);
    expect(characters.skipped).toEqual([{ id: SOURCE_CHARACTER_ID_1, name: "太郎" }]);
    expect(characterRelations.copied.map((relation) => relation.id)).toEqual(saved?.characterRelationCopied?.map((relation) => relation.id.value));
    expect(words.copied.map((word) => word.id)).toEqual(saved?.wordCopied?.map((word) => word.id.value));
    expect(words.skipped).toEqual([{ id: SOURCE_WORD_ID_1, text: "赤い手帳" }]);
    expect(events.copied.map((event) => event.id)).toEqual(saved?.eventCopied?.map((event) => event.id.value));
  });

  it("指定していない種類は保存せず、空で返すこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();
    copyWorkContentRepository.findSourceWorkWords.mockResolvedValue([createWord(SOURCE_WORD_ID_1, SOURCE_WORK_ID, "赤い手帳")]);

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, isCopyCharacter: false, isCopyEvent: false } });

    const [saved] = copyWorkContentRepository.copyWorkContent.mock.calls[0] ?? [];
    expect(Object.keys(saved ?? {})).toEqual(["wordCopied"]);
    const { characters, characterRelations, words, events } = result._unsafeUnwrap().value;
    expect(words.copied).toHaveLength(1);
    expect(characters).toEqual({ copied: [], skipped: [] });
    expect(characterRelations).toEqual({ copied: [] });
    expect(events).toEqual({ copied: [] });
  });

  it("作品IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, workId: "", body: BODY })).rejects.toThrow("作品IDが設定されていません。");
    expect(copyWorkContentRepository.findWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWork).not.toHaveBeenCalled();
  });

  it("コピー元の作品IDが空の場合、INVALID_INPUT を返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, copyWorkContentRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, sourceWorkId: "" } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_INPUT", errors: [{ field: "sourceWorkId", error: { type: "WORK_ID_EMPTY" } }] });
    expect(copyWorkContentRepository.findWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.findSourceWork).not.toHaveBeenCalled();
    expect(copyWorkContentRepository.copyWorkContent).not.toHaveBeenCalled();
  });
});
