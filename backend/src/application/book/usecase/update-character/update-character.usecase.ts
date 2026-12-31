import { err, ok, Result } from "neverthrow";
import { CharacterAge, CharacterCharacteristic, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, type CharacterAgeError, type CharacterCharacteristicError, type CharacterIconIdError, type CharacterIconValidityDomainService, type CharacterMemoError, type CharacterNameError, type CharacterUpdateError, type CharacterOccupationError, type GenderIdError, type GenderValidityDomainService, type IUpdateCharacterRepository, type UserId } from "../../../../domain";
import { UpdateCharacterResultDto } from "../../dto";

/**
 * 登場人物更新の入力値の制約違反（field は入力値の項目名）
 */
export type UpdateCharacterInputError =
  | { field: "name"; error: CharacterNameError }
  | { field: "iconId"; error: CharacterIconIdError }
  | { field: "age"; error: CharacterAgeError }
  | { field: "genderId"; error: GenderIdError }
  | { field: "occupation"; error: CharacterOccupationError }
  | { field: "characteristic"; error: CharacterCharacteristicError }
  | { field: "memo"; error: CharacterMemoError };

export type UpdateCharacterError =
  | { type: "INVALID_INPUT"; errors: UpdateCharacterInputError[] }
  | { type: "NOT_FOUND" }
  | { type: "INVALID_GENDER" }
  | { type: "INVALID_ICON" }
  | CharacterUpdateError;

type UpdateCharacterBody = {
  name: string;
  iconId: number;
  age?: string | null;
  genderId?: number | null;
  occupation?: string | null;
  characteristic?: string | null;
  memo?: string | null;
};

type PropsType = {
  userId: UserId;
  characterId: string;
  body: UpdateCharacterBody;
}

/**
 * 登場人物更新ユースケース
 */
export class UpdateCharacterUsecase {
  constructor(private readonly updateCharacterRepository: IUpdateCharacterRepository,
    private readonly genderValidityService: GenderValidityDomainService,
    private readonly characterIconValidityService: CharacterIconValidityDomainService,
  ) { }

  /**
   * 登場人物更新（名前・アイコン・年齢・性別・職業・特徴・メモを置き換える。ID・作品・削除フラグは変えない）
   * @param userId 書籍を所有するユーザーID
   * @param characterId 更新する登場人物ID
   * @param body 登場人物の更新内容
   * @returns 成功時は更新した登場人物の DTO。
   * 入力値が制約を満たさない（違反はすべて返し、DB は問い合わせない）・登場人物が存在しない（他ユーザーの書籍の登場人物・登場人物、作品または書籍が論理削除済みを含む）・
   * 性別が無効・アイコンが無効・取得した作品内の登場人物に、更新対象の削除されていない登場人物がない（CHARACTER_NOT_FOUND）・作品内に自身以外の同名の登場人物が存在する（削除済みを含む。削除済みだけの場合は DUPLICATE_DELETED_NAME）場合はエラー（いずれも保存しない）
   * @throws characterId が空の場合（DB は問い合わせない）
   */
  async execute({ userId, characterId, body }: PropsType): Promise<Result<UpdateCharacterResultDto, UpdateCharacterError>> {
    const id = CharacterId.of(characterId);

    // 入力値の制約チェック
    const input = Result.combineWithAllErrors([
      CharacterName.create(body.name).mapErr((error): UpdateCharacterInputError => ({ field: "name", error })),
      CharacterIconId.create(body.iconId).mapErr((error): UpdateCharacterInputError => ({ field: "iconId", error })),
      CharacterAge.create(body.age).mapErr((error): UpdateCharacterInputError => ({ field: "age", error })),
      GenderId.create(body.genderId).mapErr((error): UpdateCharacterInputError => ({ field: "genderId", error })),
      CharacterOccupation.create(body.occupation).mapErr((error): UpdateCharacterInputError => ({ field: "occupation", error })),
      CharacterCharacteristic.create(body.characteristic).mapErr((error): UpdateCharacterInputError => ({ field: "characteristic", error })),
      CharacterMemo.create(body.memo).mapErr((error): UpdateCharacterInputError => ({ field: "memo", error })),
    ]);
    if (input.isErr()) {
      return err({ type: "INVALID_INPUT", errors: input.error });
    }
    const [name, iconId, age, genderId, occupation, characteristic, memo] = input.value;

    // 登場人物の存在・所有者チェック
    const workCharacters = await this.updateCharacterRepository.findWorkCharacters(userId, id);
    if (!workCharacters) {
      return err({ type: "NOT_FOUND" });
    }

    // 性別の実在・有効性チェック（gender_master が唯一の真実源のため、値オブジェクトではなくここで判定する）
    if (!(await this.genderValidityService.isValid(genderId))) {
      return err({ type: "INVALID_GENDER" });
    }

    // アイコンの実在・有効性チェック
    if (!(await this.characterIconValidityService.isValid(iconId))) {
      return err({ type: "INVALID_ICON" });
    }

    // 作品内の登場人物で更新（名前重複は集約で判定する。自身は除外する）
    const updated = workCharacters.update({ id, name, iconId, age, genderId, occupation, characteristic, memo });
    if (updated.isErr()) {
      return err(updated.error);
    }

    await this.updateCharacterRepository.updateCharacter(updated.value);

    return ok(new UpdateCharacterResultDto(updated.value));
  }
}
