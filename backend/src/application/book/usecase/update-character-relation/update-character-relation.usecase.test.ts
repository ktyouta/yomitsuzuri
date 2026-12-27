import { describe, expect, it, vi } from "vitest";
import { UpdateCharacterRelationUsecase } from "..";
import { CharacterId, CharacterRelationAggregate, CharacterRelationEntity, CharacterRelationId, CharacterRelationName, CharacterValidityDomainService, UserId, WorkId, type ICharacterValidityRepository, type IUpdateCharacterRelationRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const CHARACTER_RELATION_ID = "01BX5ZZKBKACTAV9WEVGEMMVR0";
const OTHER_CHARACTER_RELATION_ID = "01BX5ZZKBKACTAV9WEVGEMMVR1";
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVC0";
const TARGET_CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVC1";
const NEW_CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVC2";
const NEW_TARGET_CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVC3";

const BODY = {
  characterId: NEW_CHARACTER_ID,
  targetCharacterId: NEW_TARGET_CHARACTER_ID,
  relationName: "弟",
};

type Options = {
  relationExists?: boolean;
  validCharacterIds?: string[];
  relations?: CharacterRelationEntity[];
};

function createCharacterRelation() {
  return CharacterRelationEntity.reconstruct({
    id: CharacterRelationId.of(CHARACTER_RELATION_ID),
    workId: WorkId.of(WORK_ID),
    characterId: CharacterId.of(CHARACTER_ID),
    targetCharacterId: CharacterId.of(TARGET_CHARACTER_ID),
    relationName: CharacterRelationName.of("兄"),
    deleteFlg: false,
  });
}

/**
 * 作品にもともとある、更新後（BODY）と同じ人物・相手・関係名の別の登場人物関係
 * @param deleteFlg 削除済みか
 */
function createSameRelation(deleteFlg: boolean) {
  return CharacterRelationEntity.reconstruct({
    id: CharacterRelationId.of(OTHER_CHARACTER_RELATION_ID),
    workId: WorkId.of(WORK_ID),
    characterId: CharacterId.of(NEW_CHARACTER_ID),
    targetCharacterId: CharacterId.of(NEW_TARGET_CHARACTER_ID),
    relationName: CharacterRelationName.of(BODY.relationName),
    deleteFlg,
  });
}

function createUsecase({ relationExists = true, validCharacterIds = [NEW_CHARACTER_ID, NEW_TARGET_CHARACTER_ID], relations = [createCharacterRelation()] }: Options = {}) {
  const updateCharacterRelationRepository = {
    findWorkCharacterRelations: vi.fn<IUpdateCharacterRelationRepository["findWorkCharacterRelations"]>()
      .mockResolvedValue(relationExists ? CharacterRelationAggregate.reconstruct({ workId: WorkId.of(WORK_ID), relations }) : null),
    updateCharacterRelation: vi.fn<IUpdateCharacterRelationRepository["updateCharacterRelation"]>().mockResolvedValue(),
  } satisfies IUpdateCharacterRelationRepository;
  const characterValidityRepository = {
    findCharacters: vi.fn<ICharacterValidityRepository["findCharacters"]>().mockResolvedValue(validCharacterIds.map((id) => ({ id }))),
  } satisfies ICharacterValidityRepository;

  const usecase = new UpdateCharacterRelationUsecase(
    updateCharacterRelationRepository,
    new CharacterValidityDomainService(characterValidityRepository),
  );

  return { usecase, updateCharacterRelationRepository, characterValidityRepository };
}

describe("UpdateCharacterRelationUsecase", () => {
  it("人物・相手・関係名を置き換えて保存し、その内容を返すこと（ID・作品は変えない）", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    expect(updateCharacterRelationRepository.updateCharacterRelation).toHaveBeenCalledTimes(1);
    const saved = updateCharacterRelationRepository.updateCharacterRelation.mock.calls[0]?.[0];
    expect(saved?.toSnapshot()).toEqual({
      id: CHARACTER_RELATION_ID,
      workId: WORK_ID,
      characterId: NEW_CHARACTER_ID,
      targetCharacterId: NEW_TARGET_CHARACTER_ID,
      relationName: "弟",
      deleteFlg: false,
    });

    expect(result._unsafeUnwrap().value).toEqual({
      id: CHARACTER_RELATION_ID,
      workId: WORK_ID,
      characterId: NEW_CHARACTER_ID,
      targetCharacterId: NEW_TARGET_CHARACTER_ID,
      relationName: "弟",
    });
  });

  it("対象の関係の作品と、変更後の人物・相手で、登場人物の有効性を判定すること", async () => {
    const { usecase, characterValidityRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    const [validatedUserId, validated] = characterValidityRepository.findCharacters.mock.calls[0] ?? [];
    expect(validatedUserId).toBe(USER_ID);
    expect(validated?.workId.value).toBe(WORK_ID);
    expect(validated?.characterId.value).toBe(NEW_CHARACTER_ID);
    expect(validated?.targetCharacterId.value).toBe(NEW_TARGET_CHARACTER_ID);
  });

  it("指定したユーザー・IDで、作品内の登場人物関係を取得すること", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    const [userId, characterRelationId] = updateCharacterRelationRepository.findWorkCharacterRelations.mock.calls[0] ?? [];
    expect(userId).toBe(USER_ID);
    expect(characterRelationId?.value).toBe(CHARACTER_RELATION_ID);
  });

  it("入力値の違反をすべて項目名付きで返し、DB を問い合わせないこと", async () => {
    const { usecase, updateCharacterRelationRepository, characterValidityRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      characterRelationId: CHARACTER_RELATION_ID,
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
    expect(updateCharacterRelationRepository.findWorkCharacterRelations).not.toHaveBeenCalled();
    expect(characterValidityRepository.findCharacters).not.toHaveBeenCalled();
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it("登場人物関係が取得できない場合、NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase({ relationExists: false });

    const result = await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it("作品内の登場人物関係に更新対象がない場合、CHARACTER_RELATION_NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase({ relations: [] });

    const result = await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_RELATION_NOT_FOUND" });
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it("人物と相手が同じ場合、CHARACTER_RELATION_SELF を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      characterRelationId: CHARACTER_RELATION_ID,
      body: { ...BODY, targetCharacterId: NEW_CHARACTER_ID },
    });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_RELATION_SELF" });
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it.each([
    { validCharacterIds: [NEW_TARGET_CHARACTER_ID], fields: ["characterId"] },
    { validCharacterIds: [NEW_CHARACTER_ID], fields: ["targetCharacterId"] },
    { validCharacterIds: [], fields: ["characterId", "targetCharacterId"] },
  ])("有効な登場人物が $validCharacterIds の場合、INVALID_CHARACTER（$fields）を返し、保存しないこと", async ({ validCharacterIds, fields }) => {
    const { usecase, updateCharacterRelationRepository } = createUsecase({ validCharacterIds });

    const result = await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_CHARACTER", fields });
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it.each([
    { label: "削除されていない関係と重複", relations: [createCharacterRelation(), createSameRelation(false)], body: BODY },
    { label: "削除済みの関係と重複", relations: [createCharacterRelation(), createSameRelation(true)], body: BODY },
    { label: "人物と相手が同じ", relations: [createCharacterRelation()], body: { ...BODY, targetCharacterId: NEW_CHARACTER_ID } },
  ])("変更後の人物・相手が無効な場合、他のエラーにも当てはまっても INVALID_CHARACTER を返し、保存しないこと（$label）", async ({ relations, body }) => {
    const { usecase, updateCharacterRelationRepository } = createUsecase({ validCharacterIds: [], relations });

    const result = await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_CHARACTER", fields: ["characterId", "targetCharacterId"] });
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it("同じ2人の間に削除されていない同じ関係名の関係がある場合、DUPLICATE_RELATION を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase({ relations: [createCharacterRelation(), createSameRelation(false)] });

    const result = await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_RELATION" });
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it("同じ2人の間に同じ関係名の関係が削除済みのものだけある場合、DUPLICATE_DELETED_RELATION を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase({ relations: [createCharacterRelation(), createSameRelation(true)] });

    const result = await usecase.execute({ userId: USER_ID, characterRelationId: CHARACTER_RELATION_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_RELATION" });
    expect(updateCharacterRelationRepository.updateCharacterRelation).not.toHaveBeenCalled();
  });

  it("登場人物関係IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, updateCharacterRelationRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, characterRelationId: "", body: BODY })).rejects.toThrow("登場人物関係IDが設定されていません。");
    expect(updateCharacterRelationRepository.findWorkCharacterRelations).not.toHaveBeenCalled();
  });
});
