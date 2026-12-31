import { describe, expect, it, vi } from "vitest";
import { GetCharacterRelationGraphUsecase } from "..";
import { UserId, type CharacterRelationGraphRelation, type IGetCharacterRelationGraphRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const WORK = { id: WORK_ID, title: "作品A" };

const CHARACTERS = [
  { id: "01BX5ZZKBKACTAV9WEVGEMMVC0", name: "山田", icon: "👨‍💼", occupation: "刑事" },
  { id: "01BX5ZZKBKACTAV9WEVGEMMVC1", name: "佐藤", icon: null, occupation: null },
  { id: "01BX5ZZKBKACTAV9WEVGEMMVC2", name: "鈴木", icon: "👤", occupation: "学生" },
];

const RELATIONS: CharacterRelationGraphRelation[] = [
  {
    id: "01BX5ZZKBKACTAV9WEVGEMMVT0",
    characterId: "01BX5ZZKBKACTAV9WEVGEMMVC0",
    targetCharacterId: "01BX5ZZKBKACTAV9WEVGEMMVC1",
    relationName: "兄",
  },
  {
    id: "01BX5ZZKBKACTAV9WEVGEMMVT1",
    characterId: "01BX5ZZKBKACTAV9WEVGEMMVC1",
    targetCharacterId: "01BX5ZZKBKACTAV9WEVGEMMVC0",
    relationName: "妹",
  },
];

/**
 * 指定した値を返すリポジトリのスタブを作る
 * @param work 作品の取得結果
 * @param characters 登場人物一覧の取得結果
 * @param relations 登場人物関係一覧の取得結果
 * @returns リポジトリのスタブ
 */
function createRepository(
  work: { id: string; title: string } | null,
  characters: { id: string; name: string; icon: string | null; occupation: string | null }[],
  relations: CharacterRelationGraphRelation[],
) {
  return {
    findWork: vi.fn<IGetCharacterRelationGraphRepository["findWork"]>().mockResolvedValue(work),
    findCharacter: vi.fn<IGetCharacterRelationGraphRepository["findCharacter"]>().mockResolvedValue(characters),
    findCharacterRelation: vi.fn<IGetCharacterRelationGraphRepository["findCharacterRelation"]>().mockResolvedValue(relations),
  } satisfies IGetCharacterRelationGraphRepository;
}

describe("GetCharacterRelationGraphUsecase", () => {
  it("作品名・登場人物一覧・登場人物関係一覧を返すこと", async () => {
    const usecase = new GetCharacterRelationGraphUsecase(createRepository(WORK, CHARACTERS, RELATIONS));

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID });

    expect(result._unsafeUnwrap().value).toEqual({
      workTitle: "作品A",
      characters: CHARACTERS,
      relations: RELATIONS,
    });
  });

  it("人物・関係が0件の場合、空の一覧を返すこと", async () => {
    const usecase = new GetCharacterRelationGraphUsecase(createRepository(WORK, [], []));

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID });

    expect(result._unsafeUnwrap().value).toEqual({ workTitle: "作品A", characters: [], relations: [] });
  });

  it("作品が取得できない場合、NOT_FOUND を返すこと", async () => {
    const usecase = new GetCharacterRelationGraphUsecase(createRepository(null, [], []));

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
  });

  it("指定したユーザー・作品IDで作品・登場人物一覧・登場人物関係一覧を問い合わせること", async () => {
    const repository = createRepository(WORK, CHARACTERS, RELATIONS);
    const usecase = new GetCharacterRelationGraphUsecase(repository);

    await usecase.execute({ userId: USER_ID, workId: WORK_ID });

    const [workUserId, workId] = repository.findWork.mock.calls[0];
    expect(workUserId).toBe(USER_ID);
    expect(workId.value).toBe(WORK_ID);
    const [characterUserId, characterWorkId] = repository.findCharacter.mock.calls[0];
    expect(characterUserId).toBe(USER_ID);
    expect(characterWorkId.value).toBe(WORK_ID);
    const [relationUserId, relationWorkId] = repository.findCharacterRelation.mock.calls[0];
    expect(relationUserId).toBe(USER_ID);
    expect(relationWorkId.value).toBe(WORK_ID);
  });

  it("作品IDが空の場合、例外になり、作品・人物・関係を問い合わせないこと", async () => {
    const repository = createRepository(WORK, CHARACTERS, RELATIONS);
    const usecase = new GetCharacterRelationGraphUsecase(repository);

    await expect(usecase.execute({ userId: USER_ID, workId: "" })).rejects.toThrow("作品IDが設定されていません。");
    expect(repository.findWork).not.toHaveBeenCalled();
    expect(repository.findCharacter).not.toHaveBeenCalled();
    expect(repository.findCharacterRelation).not.toHaveBeenCalled();
  });
});
