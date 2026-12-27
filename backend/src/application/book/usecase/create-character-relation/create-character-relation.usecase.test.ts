import { describe, expect, it, vi } from "vitest";
import { CreateCharacterRelationUsecase } from "..";
import { CharacterId, CharacterRelationAggregate, CharacterRelationEntity, CharacterRelationId, CharacterRelationName, CharacterValidityDomainService, UserId, WorkId, type ICharacterValidityRepository, type ICreateCharacterRelationRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVC0";
const TARGET_CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVC1";
const RELATION_ID = "01BX5ZZKBKACTAV9WEVGEMMVR0";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

const BODY = {
  characterId: CHARACTER_ID,
  targetCharacterId: TARGET_CHARACTER_ID,
  relationName: "兄",
};

type Options = {
  workExists?: boolean;
  validCharacterIds?: string[];
  relations?: CharacterRelationEntity[];
};

/**
 * 作品にもともとある、BODY と同じ人物・相手・関係名の登場人物関係
 * @param deleteFlg 削除済みか
 */
function createSameRelation(deleteFlg: boolean) {
  return CharacterRelationEntity.reconstruct({
    id: CharacterRelationId.of(RELATION_ID),
    workId: WorkId.of(WORK_ID),
    characterId: CharacterId.of(CHARACTER_ID),
    targetCharacterId: CharacterId.of(TARGET_CHARACTER_ID),
    relationName: CharacterRelationName.of(BODY.relationName),
    deleteFlg,
  });
}

function createUsecase({ workExists = true, validCharacterIds = [CHARACTER_ID, TARGET_CHARACTER_ID], relations = [] }: Options = {}) {
  const createCharacterRelationRepository = {
    findWork: vi.fn<ICreateCharacterRelationRepository["findWork"]>().mockResolvedValue(workExists ? { id: WORK_ID } : null),
    findWorkCharacterRelations: vi.fn<ICreateCharacterRelationRepository["findWorkCharacterRelations"]>()
      .mockResolvedValue(CharacterRelationAggregate.reconstruct({ workId: WorkId.of(WORK_ID), relations })),
    createCharacterRelation: vi.fn<ICreateCharacterRelationRepository["createCharacterRelation"]>().mockResolvedValue(),
  } satisfies ICreateCharacterRelationRepository;
  const characterValidityRepository = {
    findCharacters: vi.fn<ICharacterValidityRepository["findCharacters"]>().mockResolvedValue(validCharacterIds.map((id) => ({ id }))),
  } satisfies ICharacterValidityRepository;

  const usecase = new CreateCharacterRelationUsecase(
    createCharacterRelationRepository,
    new CharacterValidityDomainService(characterValidityRepository),
  );

  return { usecase, createCharacterRelationRepository, characterValidityRepository };
}

describe("CreateCharacterRelationUsecase", () => {
  it("指定した作品に登場人物関係を保存し、その内容を返すこと", async () => {
    const { usecase, createCharacterRelationRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(createCharacterRelationRepository.createCharacterRelation).toHaveBeenCalledTimes(1);
    const saved = createCharacterRelationRepository.createCharacterRelation.mock.calls[0]?.[0];
    expect(saved?.toSnapshot()).toEqual({
      id: expect.stringMatching(ULID_PATTERN),
      workId: WORK_ID,
      characterId: CHARACTER_ID,
      targetCharacterId: TARGET_CHARACTER_ID,
      relationName: "兄",
      deleteFlg: false,
    });

    expect(result._unsafeUnwrap().value).toEqual({
      id: saved?.id.value,
      workId: WORK_ID,
      characterId: CHARACTER_ID,
      targetCharacterId: TARGET_CHARACTER_ID,
      relationName: "兄",
    });
  });

  it("入力値の違反をすべて項目名付きで返し、DB を問い合わせないこと", async () => {
    const { usecase, createCharacterRelationRepository, characterValidityRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      workId: WORK_ID,
      body: { characterId: "", targetCharacterId: "", relationName: "" },
    });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [
        { field: "characterId", error: { type: "CHARACTER_ID_EMPTY" } },
        { field: "targetCharacterId", error: { type: "CHARACTER_ID_EMPTY" } },
        { field: "relationName", error: { type: "CHARACTER_RELATION_NAME_EMPTY" } },
      ],
    });
    expect(createCharacterRelationRepository.findWork).not.toHaveBeenCalled();
    expect(createCharacterRelationRepository.findWorkCharacterRelations).not.toHaveBeenCalled();
    expect(characterValidityRepository.findCharacters).not.toHaveBeenCalled();
    expect(createCharacterRelationRepository.createCharacterRelation).not.toHaveBeenCalled();
  });

  it("作品が取得できない場合、NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, createCharacterRelationRepository } = createUsecase({ workExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(createCharacterRelationRepository.createCharacterRelation).not.toHaveBeenCalled();
  });

  it("人物と相手が同じ場合、CHARACTER_RELATION_SELF を返し、保存しないこと", async () => {
    const { usecase, createCharacterRelationRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      workId: WORK_ID,
      body: { ...BODY, targetCharacterId: CHARACTER_ID },
    });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_RELATION_SELF" });
    expect(createCharacterRelationRepository.createCharacterRelation).not.toHaveBeenCalled();
  });

  it.each([
    { validCharacterIds: [TARGET_CHARACTER_ID], fields: ["characterId"] },
    { validCharacterIds: [CHARACTER_ID], fields: ["targetCharacterId"] },
    { validCharacterIds: [], fields: ["characterId", "targetCharacterId"] },
  ])("有効な登場人物が $validCharacterIds の場合、INVALID_CHARACTER（$fields）を返し、保存しないこと", async ({ validCharacterIds, fields }) => {
    const { usecase, createCharacterRelationRepository } = createUsecase({ validCharacterIds });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_CHARACTER", fields });
    expect(createCharacterRelationRepository.createCharacterRelation).not.toHaveBeenCalled();
  });

  it("指定した作品・人物・相手で、登場人物の有効性を判定すること", async () => {
    const { usecase, characterValidityRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    const [validatedUserId, validated] = characterValidityRepository.findCharacters.mock.calls[0] ?? [];
    expect(validatedUserId).toBe(USER_ID);
    expect(validated?.workId.value).toBe(WORK_ID);
    expect(validated?.characterId.value).toBe(CHARACTER_ID);
    expect(validated?.targetCharacterId.value).toBe(TARGET_CHARACTER_ID);
  });

  it.each([
    { label: "削除されていない関係と重複", relations: [createSameRelation(false)], body: BODY },
    { label: "削除済みの関係と重複", relations: [createSameRelation(true)], body: BODY },
    { label: "人物と相手が同じ", relations: [], body: { ...BODY, targetCharacterId: CHARACTER_ID } },
  ])("人物・相手が無効な場合、他のエラーにも当てはまっても INVALID_CHARACTER を返し、保存しないこと（$label）", async ({ relations, body }) => {
    const { usecase, createCharacterRelationRepository } = createUsecase({ validCharacterIds: [], relations });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_CHARACTER", fields: ["characterId", "targetCharacterId"] });
    expect(createCharacterRelationRepository.createCharacterRelation).not.toHaveBeenCalled();
  });

  it("同じ2人の間に削除されていない同じ関係名の関係がある場合、DUPLICATE_RELATION を返し、保存しないこと", async () => {
    const { usecase, createCharacterRelationRepository } = createUsecase({ relations: [createSameRelation(false)] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_RELATION" });
    expect(createCharacterRelationRepository.createCharacterRelation).not.toHaveBeenCalled();
  });

  it("同じ2人の間に同じ関係名の関係が削除済みのものだけある場合、DUPLICATE_DELETED_RELATION を返し、保存しないこと", async () => {
    const { usecase, createCharacterRelationRepository } = createUsecase({ relations: [createSameRelation(true)] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_RELATION" });
    expect(createCharacterRelationRepository.createCharacterRelation).not.toHaveBeenCalled();
  });

  it("workId が空の場合は throw し、DB を問い合わせないこと", async () => {
    const { usecase, createCharacterRelationRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, workId: "", body: BODY })).rejects.toThrow();
    expect(createCharacterRelationRepository.findWork).not.toHaveBeenCalled();
  });
});
