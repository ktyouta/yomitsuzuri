import { describe, it, expect, vi } from "vitest";
import { UpdateCharacterUsecase } from "..";
import { CharacterAge, CharacterAggregate, CharacterCharacteristic, CharacterEntity, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, GenderValidityDomainService, UserId, WorkId, type IGenderValidityRepository, type IUpdateCharacterRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVT0";
const OTHER_CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVT1";

const BODY = {
  name: "湯川学",
  age: "30代",
  genderId: 1,
  occupation: "物理学者",
  characteristic: "帝都大学准教授",
  memo: "更新後のメモ",
};

type Options = {
  characterExists?: boolean;
  genderExists?: boolean;
  otherCharacter?: { name: string, deleteFlg: boolean };
  deletedBeforeUpdate?: boolean;
};

/**
 * 更新前の登場人物を作成する
 * @param deleteFlg 削除済みにするか
 * @returns 永続化済みの登場人物
 */
function createStoredCharacter(deleteFlg = false) {
  return CharacterEntity.reconstruct({
    id: CharacterId.of(CHARACTER_ID),
    workId: WorkId.of(WORK_ID),
    name: CharacterName.of("石神哲哉"),
    age: CharacterAge.of("40代"),
    genderId: GenderId.of(1),
    occupation: CharacterOccupation.of("数学教師"),
    characteristic: CharacterCharacteristic.of("天才数学者"),
    memo: CharacterMemo.of("メモ"),
    deleteFlg,
  });
}

/**
 * 作品内の登場人物（更新前の登場人物と、指定があれば他の登場人物1件）を作成する
 * @param otherCharacter 他の登場人物の名前と削除フラグ
 * @param storedDeleted 更新前の登場人物を削除済みにするか（登場人物の取得後に他の操作で削除された状態）
 * @returns 作品内の登場人物
 */
function createWorkCharacters(otherCharacter: { name: string, deleteFlg: boolean } | undefined, storedDeleted: boolean) {
  const others = otherCharacter ? [CharacterEntity.reconstruct({
    id: CharacterId.of(OTHER_CHARACTER_ID),
    workId: WorkId.of(WORK_ID),
    name: CharacterName.of(otherCharacter.name),
    age: CharacterAge.of(null),
    genderId: GenderId.of(null),
    occupation: CharacterOccupation.of(null),
    characteristic: CharacterCharacteristic.of(null),
    memo: CharacterMemo.of(null),
    deleteFlg: otherCharacter.deleteFlg,
  })] : [];

  return CharacterAggregate.reconstruct({
    workId: WorkId.of(WORK_ID),
    characters: [createStoredCharacter(storedDeleted), ...others],
  });
}

function createUsecase({ characterExists = true, genderExists = true, otherCharacter, deletedBeforeUpdate = false }: Options = {}) {
  const updateCharacterRepository = {
    findCharacter: vi.fn<IUpdateCharacterRepository["findCharacter"]>().mockResolvedValue(characterExists ? createStoredCharacter() : null),
    findWorkCharacters: vi.fn<IUpdateCharacterRepository["findWorkCharacters"]>().mockImplementation(async () => createWorkCharacters(otherCharacter, deletedBeforeUpdate)),
    updateCharacter: vi.fn<IUpdateCharacterRepository["updateCharacter"]>().mockResolvedValue(),
  } satisfies IUpdateCharacterRepository;
  const genderValidityRepository = {
    exists: vi.fn<IGenderValidityRepository["exists"]>().mockResolvedValue(genderExists),
  } satisfies IGenderValidityRepository;

  const usecase = new UpdateCharacterUsecase(
    updateCharacterRepository,
    new GenderValidityDomainService(genderValidityRepository),
  );

  return { usecase, updateCharacterRepository, genderValidityRepository };
}

describe("UpdateCharacterUsecase", () => {
  it("登場人物を更新内容で保存し、その内容を返すこと（ID・作品・削除フラグは変えない）", async () => {
    const { usecase, updateCharacterRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: BODY });

    expect(updateCharacterRepository.updateCharacter).toHaveBeenCalledTimes(1);
    const savedCharacter = updateCharacterRepository.updateCharacter.mock.calls[0]?.[0];
    expect(savedCharacter?.toSnapshot()).toEqual({
      id: CHARACTER_ID,
      workId: WORK_ID,
      name: "湯川学",
      age: "30代",
      genderId: 1,
      occupation: "物理学者",
      characteristic: "帝都大学准教授",
      memo: "更新後のメモ",
      deleteFlg: false,
    });

    const dto = result._unsafeUnwrap();
    expect(dto.value).toEqual({
      id: CHARACTER_ID,
      workId: WORK_ID,
      name: "湯川学",
      age: "30代",
      genderId: 1,
      occupation: "物理学者",
      characteristic: "帝都大学准教授",
      memo: "更新後のメモ",
    });
  });

  it("名前以外が未指定の場合、null で保存され、性別を問い合わせないこと", async () => {
    const { usecase, updateCharacterRepository, genderValidityRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: { name: "石神哲哉" } });

    const snapshot = updateCharacterRepository.updateCharacter.mock.calls[0]?.[0].toSnapshot();
    expect(snapshot?.age).toBeNull();
    expect(snapshot?.genderId).toBeNull();
    expect(snapshot?.occupation).toBeNull();
    expect(snapshot?.characteristic).toBeNull();
    expect(snapshot?.memo).toBeNull();
    expect(genderValidityRepository.exists).not.toHaveBeenCalled();
  });

  it("指定したユーザー・登場人物IDで登場人物を問い合わせ、登場人物の作品で作品内の登場人物を問い合わせること", async () => {
    const { usecase, updateCharacterRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: BODY });

    const [characterUserId, characterId] = updateCharacterRepository.findCharacter.mock.calls[0] ?? [];
    expect(characterUserId).toBe(USER_ID);
    expect(characterId?.value).toBe(CHARACTER_ID);
    const [charactersUserId, charactersWorkId] = updateCharacterRepository.findWorkCharacters.mock.calls[0] ?? [];
    expect(charactersUserId).toBe(USER_ID);
    expect(charactersWorkId?.value).toBe(WORK_ID);
  });

  it("自身と同じ名前のまま更新できること（重複の判定から自身を除外する）", async () => {
    const { usecase, updateCharacterRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: { ...BODY, name: "石神哲哉" } });

    expect(result.isOk()).toBe(true);
    expect(updateCharacterRepository.updateCharacter.mock.calls[0]?.[0].name.value).toBe("石神哲哉");
  });

  it("前後の空白を除いた名前で同名の登場人物を判定すること", async () => {
    const { usecase, updateCharacterRepository } = createUsecase({ otherCharacter: { name: "湯川学", deleteFlg: false } });

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: { ...BODY, name: "  湯川学  " } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_NAME" });
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });

  it("登場人物が取得できない場合、NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRepository } = createUsecase({ characterExists: false });

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });

  it("性別が無効な場合、INVALID_GENDER を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRepository } = createUsecase({ genderExists: false });

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_GENDER" });
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });

  it("作品内に自身以外の削除されていない同名の登場人物が存在する場合、DUPLICATE_NAME を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRepository } = createUsecase({ otherCharacter: { name: "湯川学", deleteFlg: false } });

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_NAME" });
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });

  it("登場人物の取得後に他の操作で削除された場合、CHARACTER_NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRepository } = createUsecase({ deletedBeforeUpdate: true });

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "CHARACTER_NOT_FOUND" });
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });

  it("作品内に自身以外の削除済みの同名の登場人物だけが存在する場合、DUPLICATE_DELETED_NAME を返し、保存しないこと", async () => {
    const { usecase, updateCharacterRepository } = createUsecase({ otherCharacter: { name: "湯川学", deleteFlg: true } });

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_NAME" });
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });

  it("入力値が制約を満たさない場合、INVALID_INPUT で違反をすべて項目名とともに返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, updateCharacterRepository, genderValidityRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      characterId: CHARACTER_ID,
      body: {
        name: "   ",
        age: "あ".repeat(21),
        genderId: 0,
        occupation: "あ".repeat(51),
        characteristic: "あ".repeat(501),
        memo: "あ".repeat(2001),
      },
    });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [
        { field: "name", error: { type: "CHARACTER_NAME_EMPTY" } },
        { field: "age", error: { type: "CHARACTER_AGE_TOO_LONG", max: 20 } },
        { field: "genderId", error: { type: "GENDER_ID_INVALID" } },
        { field: "occupation", error: { type: "CHARACTER_OCCUPATION_TOO_LONG", max: 50 } },
        { field: "characteristic", error: { type: "CHARACTER_CHARACTERISTIC_TOO_LONG", max: 500 } },
        { field: "memo", error: { type: "CHARACTER_MEMO_TOO_LONG", max: 2000 } },
      ],
    });
    expect(updateCharacterRepository.findCharacter).not.toHaveBeenCalled();
    expect(genderValidityRepository.exists).not.toHaveBeenCalled();
    expect(updateCharacterRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });

  it("違反している項目だけを INVALID_INPUT で返すこと", async () => {
    const { usecase } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, characterId: CHARACTER_ID, body: { ...BODY, name: "   " } });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [{ field: "name", error: { type: "CHARACTER_NAME_EMPTY" } }],
    });
  });

  it("登場人物IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, updateCharacterRepository, genderValidityRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, characterId: "", body: BODY })).rejects.toThrow("登場人物IDが設定されていません。");
    expect(updateCharacterRepository.findCharacter).not.toHaveBeenCalled();
    expect(genderValidityRepository.exists).not.toHaveBeenCalled();
    expect(updateCharacterRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(updateCharacterRepository.updateCharacter).not.toHaveBeenCalled();
  });
});
