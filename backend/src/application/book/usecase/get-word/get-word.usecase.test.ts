import { describe, it, expect, vi } from "vitest";
import { GetWordUsecase } from "..";
import { UserId, type IGetWordRepository, type WordDetail } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORD_ID = "01BX5ZZKBKACTAV9WEVGEMMVT0";

const WORD: WordDetail = {
  id: WORD_ID,
  workId: "01BX5ZZKBKACTAV9WEVGEMMVT1",
  workTitle: "どんどん橋、落ちた",
  text: "赤い封筒",
  memo: "犯人の手がかり？",
  page: 42,
  updatedAt: "2026-12-14T00:00:00.000Z",
  deleteFlg: false,
};

function createRepository(word: WordDetail | null) {
  return {
    findWord: vi.fn<IGetWordRepository["findWord"]>().mockResolvedValue(word),
  } satisfies IGetWordRepository;
}

describe("GetWordUsecase", () => {
  it("取得した気になるワードをそのまま返すこと", async () => {
    const usecase = new GetWordUsecase(createRepository(WORD));

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID });

    expect(result._unsafeUnwrap().value).toEqual(WORD);
  });

  it("メモ・ページが未入力の気になるワードも、null のまま返すこと", async () => {
    const word: WordDetail = { ...WORD, memo: null, page: null };
    const usecase = new GetWordUsecase(createRepository(word));

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID });

    expect(result._unsafeUnwrap().value).toEqual(word);
  });

  it("論理削除済みの気になるワードも、そのまま返すこと", async () => {
    const word: WordDetail = { ...WORD, deleteFlg: true };
    const usecase = new GetWordUsecase(createRepository(word));

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID });

    expect(result._unsafeUnwrap().value).toEqual(word);
  });

  it("気になるワードが取得できない場合、NOT_FOUND を返すこと", async () => {
    const usecase = new GetWordUsecase(createRepository(null));

    const result = await usecase.execute({ userId: USER_ID, wordId: WORD_ID });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
  });

  it("指定したユーザー・気になるワードIDで気になるワードを問い合わせること", async () => {
    const repository = createRepository(WORD);
    const usecase = new GetWordUsecase(repository);

    await usecase.execute({ userId: USER_ID, wordId: WORD_ID });

    const [userId, wordId] = repository.findWord.mock.calls[0];
    expect(userId).toBe(USER_ID);
    expect(wordId.value).toBe(WORD_ID);
  });

  it("気になるワードIDが空の場合、例外になり、気になるワードを問い合わせないこと", async () => {
    const repository = createRepository(WORD);
    const usecase = new GetWordUsecase(repository);

    await expect(usecase.execute({ userId: USER_ID, wordId: "" })).rejects.toThrow("気になるワードIDが設定されていません。");
    expect(repository.findWord).not.toHaveBeenCalled();
  });
});
