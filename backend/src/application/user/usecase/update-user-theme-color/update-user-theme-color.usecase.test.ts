import { describe, it, expect, vi } from "vitest";
import { UpdateUserThemeColorUsecase } from "..";
import { LoginCredentialId, LoginId, UserAggregate, UserBirthday, UserId, UserName, UserPassword, UserSalt, UserThemeColor, type IUpdateUserThemeColorRepository } from "../../../../domain";

const USER_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAV";

function createUser() {
  return UserAggregate.reconstruct({
    id: UserId.of(USER_ID),
    name: UserName.of("testuser"),
    birthday: UserBirthday.of("19900101"),
    darkMode: false,
    themeColor: UserThemeColor.initial(),
    loginCredentialId: LoginCredentialId.of("01BX5ZZKBKACTAV9WEVGEMMVRZ"),
    loginId: LoginId.of("testuser"),
    password: UserPassword.of("hashed"),
    salt: UserSalt.of("salt"),
    deleteFlg: false,
  });
}

function createRepository(user: UserAggregate | null, updated = true) {
  return {
    findUser: vi.fn<IUpdateUserThemeColorRepository["findUser"]>().mockResolvedValue(user),
    updateThemeColor: vi.fn<IUpdateUserThemeColorRepository["updateThemeColor"]>().mockResolvedValue(updated),
  } satisfies IUpdateUserThemeColorRepository;
}

describe("UpdateUserThemeColorUsecase", () => {
  it("更新できた場合、指定したテーマカラーを持つ結果を返すこと", async () => {
    const repository = createRepository(createUser());
    const usecase = new UpdateUserThemeColorUsecase(repository);

    const result = await usecase.execute({ userId: UserId.of(USER_ID), themeColor: "green" });

    expect(result._unsafeUnwrap().value).toEqual({ themeColor: "green" });
    expect(repository.updateThemeColor.mock.calls[0]?.[0].themeColor.value).toBe("green");
  });

  it("対象ユーザーが存在しない場合、NOT_FOUNDを返し、更新しないこと", async () => {
    const repository = createRepository(null);
    const usecase = new UpdateUserThemeColorUsecase(repository);

    const result = await usecase.execute({ userId: UserId.of(USER_ID), themeColor: "green" });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
    expect(repository.updateThemeColor).not.toHaveBeenCalled();
  });

  it("更新できなかった場合、NOT_FOUNDを返すこと", async () => {
    const usecase = new UpdateUserThemeColorUsecase(createRepository(createUser(), false));

    const result = await usecase.execute({ userId: UserId.of(USER_ID), themeColor: "green" });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
  });

  it("選択できる色でない場合、INVALID_INPUTを返し、DBに問い合わせないこと", async () => {
    const repository = createRepository(createUser());
    const usecase = new UpdateUserThemeColorUsecase(repository);

    const result = await usecase.execute({ userId: UserId.of(USER_ID), themeColor: "red" });

    expect(result._unsafeUnwrapErr()).toEqual({
      type: "INVALID_INPUT",
      errors: [{ field: "themeColor", error: { type: "USER_THEME_COLOR_INVALID" } }],
    });
    expect(repository.findUser).not.toHaveBeenCalled();
    expect(repository.updateThemeColor).not.toHaveBeenCalled();
  });
});
