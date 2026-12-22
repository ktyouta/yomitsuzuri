import { describe, it, expect, vi } from "vitest";
import { CreateWordUsecase } from "..";
import { UserId, WordAggregate, WordEntity, WordId, WordMemo, WordPage, WordText, WorkId, type ICreateWordRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const EXISTING_WORD_ID = "01BX5ZZKBKACTAV9WEVGEMMVT0";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

const BODY = {
  text: "赤い手帳",
  memo: "メモ",
  page: 42,
};

type Options = {
  workExists?: boolean;
  workWords?: { text: string, deleteFlg: boolean }[];
};

/**
 * 作品内の既存の気になるワードを作成する
 * @param workWords 既存の気になるワードのワードと削除フラグ
 * @returns 作品内の気になるワード
 */
function createWorkWords(workWords: { text: string, deleteFlg: boolean }[]) {
  return WordAggregate.reconstruct({
    workId: WorkId.of(WORK_ID),
    words: workWords.map((word, index) => WordEntity.reconstruct({
      id: WordId.of(`${EXISTING_WORD_ID.slice(0, -1)}${index}`),
      workId: WorkId.of(WORK_ID),
      text: WordText.of(word.text),
      memo: WordMemo.of(null),
      page: WordPage.of(null),
      deleteFlg: word.deleteFlg,
    })),
  });
}

function createUsecase({ workExists = true, workWords = [] }: Options = {}) {
  const createWordRepository = {
    findWork: vi.fn<ICreateWordRepository["findWork"]>().mockResolvedValue(workExists ? { id: WORK_ID } : null),
    findWorkWords: vi.fn<ICreateWordRepository["findWorkWords"]>().mockImplementation(async () => createWorkWords(workWords)),
    createWord: vi.fn<ICreateWordRepository["createWord"]>().mockResolvedValue(),
  } satisfies ICreateWordRepository;

  const usecase = new CreateWordUsecase(createWordRepository);

  return { usecase, createWordRepository };
}

describe("CreateWordUsecase", () => {
  it("指定した作品に気になるワードを保存し、その内容を返すこと", async () => {
    const { usecase, createWordRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(createWordRepository.createWord).toHaveBeenCalledTimes(1);
    const savedWord = createWordRepository.createWord.mock.calls[0]?.[0];
    expect(savedWord?.toSnapshot()).toEqual({
      id: expect.stringMatching(ULID_PATTERN),
      workId: WORK_ID,
      text: "赤い手帳",
      memo: "メモ",
      page: 42,
      deleteFlg: false,
    });

    expect(result._unsafeUnwrap().value).toEqual({
      id: savedWord?.id.value,
      workId: WORK_ID,
      text: "赤い手帳",
      memo: "メモ",
      page: 42,
    });
  });

  it("ワード以外が未指定の場合、null で保存されること", async () => {
    const { usecase, createWordRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { text: "赤い手帳" } });

    const snapshot = createWordRepository.createWord.mock.calls[0]?.[0].toSnapshot();
    expect(snapshot?.memo).toBeNull();
    expect(snapshot?.page).toBeNull();
  });

  it("作品が取得できない場合、NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, createWordRepository } = createUsecase({ workExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(createWordRepository.createWord).not.toHaveBeenCalled();
  });

  it("作品内に削除されていない同じワードが存在する場合、DUPLICATE_TEXT を返し、保存しないこと", async () => {
    const { usecase, createWordRepository } = createUsecase({ workWords: [{ text: "赤い手帳", deleteFlg: false }] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TEXT" });
    expect(createWordRepository.createWord).not.toHaveBeenCalled();
  });

  it("作品内に同じワードが削除済みのものだけ存在する場合、DUPLICATE_DELETED_TEXT を返し、保存しないこと", async () => {
    const { usecase, createWordRepository } = createUsecase({ workWords: [{ text: "赤い手帳", deleteFlg: true }] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_TEXT" });
    expect(createWordRepository.createWord).not.toHaveBeenCalled();
  });

  it("指定したユーザー・作品IDで作品と作品内の気になるワードを問い合わせること", async () => {
    const { usecase, createWordRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    const [workUserId, workId] = createWordRepository.findWork.mock.calls[0] ?? [];
    expect(workUserId).toBe(USER_ID);
    expect(workId?.value).toBe(WORK_ID);
    const [wordsUserId, wordsWorkId] = createWordRepository.findWorkWords.mock.calls[0] ?? [];
    expect(wordsUserId).toBe(USER_ID);
    expect(wordsWorkId?.value).toBe(WORK_ID);
  });

  it("前後の空白を除いたワードで同じワードを判定すること", async () => {
    const { usecase, createWordRepository } = createUsecase({ workWords: [{ text: "赤い手帳", deleteFlg: false }] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, text: "  赤い手帳  " } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TEXT" });
    expect(createWordRepository.createWord).not.toHaveBeenCalled();
  });

  it("入力値が制約を満たさない場合、INVALID_INPUT で違反をすべて項目名とともに返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, createWordRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      workId: WORK_ID,
      body: {
        text: "   ",
        memo: "あ".repeat(2001),
        page: 0,
      },
    });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [
        { field: "text", error: { type: "WORD_EMPTY" } },
        { field: "memo", error: { type: "WORD_MEMO_TOO_LONG", max: 2000 } },
        { field: "page", error: { type: "WORD_PAGE_INVALID", min: 1 } },
      ],
    });
    expect(createWordRepository.findWork).not.toHaveBeenCalled();
    expect(createWordRepository.findWorkWords).not.toHaveBeenCalled();
    expect(createWordRepository.createWord).not.toHaveBeenCalled();
  });

  it("違反している項目だけを INVALID_INPUT で返すこと", async () => {
    const { usecase } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, text: "   " } });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [{ field: "text", error: { type: "WORD_EMPTY" } }],
    });
  });

  it("作品IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, createWordRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, workId: "", body: BODY })).rejects.toThrow("作品IDが設定されていません。");
    expect(createWordRepository.findWork).not.toHaveBeenCalled();
    expect(createWordRepository.findWorkWords).not.toHaveBeenCalled();
    expect(createWordRepository.createWord).not.toHaveBeenCalled();
  });
});
