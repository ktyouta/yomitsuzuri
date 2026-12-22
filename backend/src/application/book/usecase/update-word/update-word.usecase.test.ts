import { describe, it, expect, vi } from "vitest";
import { UpdateWordUsecase } from "..";
import { UserId, WordAggregate, WordEntity, WordId, WordMemo, WordPage, WordText, WorkId, type IUpdateWordRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORD_ID = "01BX5ZZKBKACTAV9WEVGEMMVT0";
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const OTHER_WORD_ID = "01BX5ZZKBKACTAV9WEVGEMMVT1";

const BODY = {
  text: "青い封筒",
  memo: "更新後のメモ",
  page: 120,
};

/**
 * 更新前の気になるワードを作成する
 * @param deleteFlg 削除済みにするか
 * @returns 永続化済みの気になるワード
 */
function createWord(deleteFlg = false) {
  return WordEntity.reconstruct({
    id: WordId.of(WORD_ID),
    workId: WorkId.of(WORK_ID),
    text: WordText.of("赤い手帳"),
    memo: WordMemo.of("メモ"),
    page: WordPage.of(42),
    deleteFlg,
  });
}

type Options = {
  wordExists?: boolean;
  otherWord?: { text: string, deleteFlg: boolean };
  deletedBeforeUpdate?: boolean;
};

/**
 * 作品内の気になるワード（更新前の気になるワードと、指定があれば他の気になるワード1件）を作成する
 * @param otherWord 他の気になるワードのワードと削除フラグ
 * @param storedDeleted 更新前の気になるワードを削除済みにするか（気になるワードの取得後に他の操作で削除された状態）
 * @returns 作品内の気になるワード
 */
function createWorkWords(otherWord: { text: string, deleteFlg: boolean } | undefined, storedDeleted: boolean) {
  const others = otherWord ? [WordEntity.reconstruct({
    id: WordId.of(OTHER_WORD_ID),
    workId: WorkId.of(WORK_ID),
    text: WordText.of(otherWord.text),
    memo: WordMemo.of(null),
    page: WordPage.of(null),
    deleteFlg: otherWord.deleteFlg,
  })] : [];

  return WordAggregate.reconstruct({
    workId: WorkId.of(WORK_ID),
    words: [createWord(storedDeleted), ...others],
  });
}

function createUsecase({ wordExists = true, otherWord, deletedBeforeUpdate = false }: Options = {}) {
  const updateWordRepository = {
    findWord: vi.fn<IUpdateWordRepository["findWord"]>().mockResolvedValue(wordExists ? createWord() : null),
    findWorkWords: vi.fn<IUpdateWordRepository["findWorkWords"]>().mockImplementation(async () => createWorkWords(otherWord, deletedBeforeUpdate)),
    updateWord: vi.fn<IUpdateWordRepository["updateWord"]>().mockResolvedValue(),
  } satisfies IUpdateWordRepository;

  const usecase = new UpdateWordUsecase(updateWordRepository);

  return { usecase, updateWordRepository };
}

describe("UpdateWordUsecase", () => {
  it("気になるワードを更新内容で保存し、その内容を返すこと", async () => {
    const { usecase, updateWordRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: BODY });

    expect(updateWordRepository.updateWord).toHaveBeenCalledTimes(1);
    const savedWord = updateWordRepository.updateWord.mock.calls[0]?.[0];
    expect(savedWord?.toSnapshot()).toEqual({
      id: WORD_ID,
      workId: WORK_ID,
      text: "青い封筒",
      memo: "更新後のメモ",
      page: 120,
      deleteFlg: false,
    });

    expect(result._unsafeUnwrap().value).toEqual({
      id: WORD_ID,
      workId: WORK_ID,
      text: "青い封筒",
      memo: "更新後のメモ",
      page: 120,
    });
  });

  it("ワード以外が未指定の場合、null で保存されること", async () => {
    const { usecase, updateWordRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: { text: "青い封筒" } });

    const snapshot = updateWordRepository.updateWord.mock.calls[0]?.[0].toSnapshot();
    expect(snapshot?.memo).toBeNull();
    expect(snapshot?.page).toBeNull();
  });

  it("指定したユーザー・IDで気になるワードを問い合わせ、気になるワードの作品で作品内の気になるワードを問い合わせること", async () => {
    const { usecase, updateWordRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: BODY });

    const [findUserId, findWordId] = updateWordRepository.findWord.mock.calls[0] ?? [];
    expect(findUserId).toBe(USER_ID);
    expect(findWordId?.value).toBe(WORD_ID);
    const [wordsUserId, wordsWorkId] = updateWordRepository.findWorkWords.mock.calls[0] ?? [];
    expect(wordsUserId).toBe(USER_ID);
    expect(wordsWorkId?.value).toBe(WORK_ID);
  });

  it("自身と同じワードのまま更新できること（重複の判定から自身を除外する）", async () => {
    const { usecase, updateWordRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: { ...BODY, text: "赤い手帳" } });

    expect(result.isOk()).toBe(true);
    expect(updateWordRepository.updateWord.mock.calls[0]?.[0].text.value).toBe("赤い手帳");
  });

  it("前後の空白を除いたワードで同じワードを判定すること", async () => {
    const { usecase, updateWordRepository } = createUsecase({ otherWord: { text: "青い封筒", deleteFlg: false } });

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: { ...BODY, text: "  青い封筒  " } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TEXT" });
    expect(updateWordRepository.updateWord).not.toHaveBeenCalled();
  });

  it("気になるワードが取得できない場合、NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, updateWordRepository } = createUsecase({ wordExists: false });

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(updateWordRepository.updateWord).not.toHaveBeenCalled();
  });

  it("作品内に自身以外の削除されていない同じワードが存在する場合、DUPLICATE_TEXT を返し、保存しないこと", async () => {
    const { usecase, updateWordRepository } = createUsecase({ otherWord: { text: "青い封筒", deleteFlg: false } });

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TEXT" });
    expect(updateWordRepository.updateWord).not.toHaveBeenCalled();
  });

  it("気になるワードの取得後に他の操作で削除された場合、WORD_NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, updateWordRepository } = createUsecase({ deletedBeforeUpdate: true });

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "WORD_NOT_FOUND" });
    expect(updateWordRepository.updateWord).not.toHaveBeenCalled();
  });

  it("作品内に自身以外の同じワードが削除済みのものだけ存在する場合、DUPLICATE_DELETED_TEXT を返し、保存しないこと", async () => {
    const { usecase, updateWordRepository } = createUsecase({ otherWord: { text: "青い封筒", deleteFlg: true } });

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_TEXT" });
    expect(updateWordRepository.updateWord).not.toHaveBeenCalled();
  });

  it("入力値が制約を満たさない場合、INVALID_INPUT で違反をすべて項目名とともに返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, updateWordRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      wordId: WORD_ID,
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
    expect(updateWordRepository.findWord).not.toHaveBeenCalled();
    expect(updateWordRepository.findWorkWords).not.toHaveBeenCalled();
    expect(updateWordRepository.updateWord).not.toHaveBeenCalled();
  });

  it("違反している項目だけを INVALID_INPUT で返すこと", async () => {
    const { usecase } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID, body: { ...BODY, text: "   " } });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [{ field: "text", error: { type: "WORD_EMPTY" } }],
    });
  });

  it("気になるワードIDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, updateWordRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, wordId: "", body: BODY })).rejects.toThrow("気になるワードIDが設定されていません。");
    expect(updateWordRepository.findWord).not.toHaveBeenCalled();
    expect(updateWordRepository.findWorkWords).not.toHaveBeenCalled();
    expect(updateWordRepository.updateWord).not.toHaveBeenCalled();
  });
});
