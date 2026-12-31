import { describe, it, expect, vi } from "vitest";
import { CreateCharacterUsecase } from "..";
import { CharacterAge, CharacterAggregate, CharacterCharacteristic, CharacterEntity, CharacterIconId, CharacterIconValidityDomainService, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, GenderValidityDomainService, UserId, WorkId, type ICharacterIconValidityRepository, type ICreateCharacterRepository, type IGenderValidityRepository } from "../../../../domain";

const USER_ID = UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV");
const WORK_ID = "01BX5ZZKBKACTAV9WEVGEMMVS0";
const EXISTING_CHARACTER_ID = "01BX5ZZKBKACTAV9WEVGEMMVT0";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

const BODY = {
  name: "石神哲哉",
  iconId: 2,
  age: "40代",
  genderId: 1,
  occupation: "数学教師",
  characteristic: "天才数学者",
  memo: "メモ",
};

type Options = {
  workExists?: boolean;
  genderExists?: boolean;
  iconExists?: boolean;
  workCharacters?: { name: string, deleteFlg: boolean }[];
};

/**
 * 作品内の既存の登場人物を作成する
 * @param workCharacters 既存の登場人物の名前と削除フラグ
 * @returns 作品内の登場人物
 */
function createWorkCharacters(workCharacters: { name: string, deleteFlg: boolean }[]) {
  return CharacterAggregate.reconstruct({
    workId: WorkId.of(WORK_ID),
    characters: workCharacters.map((character, index) => CharacterEntity.reconstruct({
      id: CharacterId.of(`${EXISTING_CHARACTER_ID.slice(0, -1)}${index}`),
      workId: WorkId.of(WORK_ID),
      name: CharacterName.of(character.name),
      iconId: CharacterIconId.of(2),
      age: CharacterAge.of(null),
      genderId: GenderId.of(null),
      occupation: CharacterOccupation.of(null),
      characteristic: CharacterCharacteristic.of(null),
      memo: CharacterMemo.of(null),
      deleteFlg: character.deleteFlg,
    })),
  });
}

function createUsecase({ workExists = true, genderExists = true, iconExists = true, workCharacters = [] }: Options = {}) {
  const createCharacterRepository = {
    findWork: vi.fn<ICreateCharacterRepository["findWork"]>().mockResolvedValue(workExists ? { id: WORK_ID } : null),
    findWorkCharacters: vi.fn<ICreateCharacterRepository["findWorkCharacters"]>().mockImplementation(async () => createWorkCharacters(workCharacters)),
    createCharacter: vi.fn<ICreateCharacterRepository["createCharacter"]>().mockResolvedValue(),
  } satisfies ICreateCharacterRepository;
  const genderValidityRepository = {
    findGender: vi.fn<IGenderValidityRepository["findGender"]>().mockImplementation(async (genderId) => genderExists ? genderId : null),
  } satisfies IGenderValidityRepository;
  const characterIconValidityRepository = {
    findCharacterIcon: vi.fn<ICharacterIconValidityRepository["findCharacterIcon"]>().mockImplementation(async (iconId) => iconExists ? iconId : null),
  } satisfies ICharacterIconValidityRepository;

  const usecase = new CreateCharacterUsecase(
    createCharacterRepository,
    new GenderValidityDomainService(genderValidityRepository),
    new CharacterIconValidityDomainService(characterIconValidityRepository),
  );

  return { usecase, createCharacterRepository, genderValidityRepository, characterIconValidityRepository };
}

describe("CreateCharacterUsecase", () => {
  it("指定した作品に登場人物を保存し、その内容を返すこと", async () => {
    const { usecase, createCharacterRepository } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(createCharacterRepository.createCharacter).toHaveBeenCalledTimes(1);
    const savedCharacter = createCharacterRepository.createCharacter.mock.calls[0]?.[0];
    expect(savedCharacter?.toSnapshot()).toEqual({
      id: expect.stringMatching(ULID_PATTERN),
      workId: WORK_ID,
      name: "石神哲哉",
      iconId: 2,
      age: "40代",
      genderId: 1,
      occupation: "数学教師",
      characteristic: "天才数学者",
      memo: "メモ",
      deleteFlg: false,
    });

    const dto = result._unsafeUnwrap();
    expect(dto.value.id).toBe(savedCharacter?.id.value);
    expect(dto.value.name).toBe("石神哲哉");
  });

  it("名前・アイコン以外が未指定の場合、null で保存され、性別を問い合わせないこと", async () => {
    const { usecase, createCharacterRepository, genderValidityRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { name: "石神哲哉", iconId: 2 } });

    const snapshot = createCharacterRepository.createCharacter.mock.calls[0]?.[0].toSnapshot();
    expect(snapshot?.age).toBeNull();
    expect(snapshot?.genderId).toBeNull();
    expect(snapshot?.occupation).toBeNull();
    expect(snapshot?.characteristic).toBeNull();
    expect(snapshot?.memo).toBeNull();
    expect(genderValidityRepository.findGender).not.toHaveBeenCalled();
  });

  it("作品が取得できない場合、NOT_FOUND を返し、保存しないこと", async () => {
    const { usecase, createCharacterRepository } = createUsecase({ workExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("性別が無効な場合、INVALID_GENDER を返し、保存しないこと", async () => {
    const { usecase, createCharacterRepository } = createUsecase({ genderExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_GENDER" });
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("アイコンが無効な場合、INVALID_ICON を返し、保存しないこと", async () => {
    const { usecase, createCharacterRepository } = createUsecase({ iconExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_ICON" });
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("性別もアイコンも無効な場合、INVALID_GENDER を返すこと（性別を先に判定する）", async () => {
    const { usecase, createCharacterRepository } = createUsecase({ genderExists: false, iconExists: false });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_GENDER" });
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("作品内に削除されていない同名の登場人物が存在する場合、DUPLICATE_NAME を返し、保存しないこと", async () => {
    const { usecase, createCharacterRepository } = createUsecase({ workCharacters: [{ name: "石神哲哉", deleteFlg: false }] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_NAME" });
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("作品内に削除済みの同名の登場人物だけが存在する場合、DUPLICATE_DELETED_NAME を返し、保存しないこと", async () => {
    const { usecase, createCharacterRepository } = createUsecase({ workCharacters: [{ name: "石神哲哉", deleteFlg: true }] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_NAME" });
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("指定したユーザー・作品IDで作品と作品内の登場人物を問い合わせること", async () => {
    const { usecase, createCharacterRepository } = createUsecase();

    await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: BODY });

    const [workUserId, workId] = createCharacterRepository.findWork.mock.calls[0] ?? [];
    expect(workUserId).toBe(USER_ID);
    expect(workId?.value).toBe(WORK_ID);
    const [charactersUserId, charactersWorkId] = createCharacterRepository.findWorkCharacters.mock.calls[0] ?? [];
    expect(charactersUserId).toBe(USER_ID);
    expect(charactersWorkId?.value).toBe(WORK_ID);
  });

  it("前後の空白を除いた名前で同名の登場人物を判定すること", async () => {
    const { usecase, createCharacterRepository } = createUsecase({ workCharacters: [{ name: "石神哲哉", deleteFlg: false }] });

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, name: "  石神哲哉  " } });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_NAME" });
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("入力値が制約を満たさない場合、INVALID_INPUT で違反をすべて項目名とともに返し、DB を問い合わせず保存しないこと", async () => {
    const { usecase, createCharacterRepository, genderValidityRepository, characterIconValidityRepository } = createUsecase();

    const result = await usecase.execute({
      userId: USER_ID,
      workId: WORK_ID,
      body: {
        name: "   ",
        iconId: 0,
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
        { field: "iconId", error: { type: "CHARACTER_ICON_ID_INVALID" } },
        { field: "age", error: { type: "CHARACTER_AGE_TOO_LONG", max: 20 } },
        { field: "genderId", error: { type: "GENDER_ID_INVALID" } },
        { field: "occupation", error: { type: "CHARACTER_OCCUPATION_TOO_LONG", max: 50 } },
        { field: "characteristic", error: { type: "CHARACTER_CHARACTERISTIC_TOO_LONG", max: 500 } },
        { field: "memo", error: { type: "CHARACTER_MEMO_TOO_LONG", max: 2000 } },
      ],
    });
    expect(createCharacterRepository.findWork).not.toHaveBeenCalled();
    expect(genderValidityRepository.findGender).not.toHaveBeenCalled();
    expect(characterIconValidityRepository.findCharacterIcon).not.toHaveBeenCalled();
    expect(createCharacterRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });

  it("違反している項目だけを INVALID_INPUT で返すこと", async () => {
    const { usecase } = createUsecase();

    const result = await usecase.execute({ userId: USER_ID, workId: WORK_ID, body: { ...BODY, name: "   " } });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [{ field: "name", error: { type: "CHARACTER_NAME_EMPTY" } }],
    });
  });

  it("作品IDが空の場合、例外になり、DB を問い合わせないこと", async () => {
    const { usecase, createCharacterRepository, genderValidityRepository, characterIconValidityRepository } = createUsecase();

    await expect(usecase.execute({ userId: USER_ID, workId: "", body: BODY })).rejects.toThrow("作品IDが設定されていません。");
    expect(createCharacterRepository.findWork).not.toHaveBeenCalled();
    expect(genderValidityRepository.findGender).not.toHaveBeenCalled();
    expect(characterIconValidityRepository.findCharacterIcon).not.toHaveBeenCalled();
    expect(createCharacterRepository.findWorkCharacters).not.toHaveBeenCalled();
    expect(createCharacterRepository.createCharacter).not.toHaveBeenCalled();
  });
});
