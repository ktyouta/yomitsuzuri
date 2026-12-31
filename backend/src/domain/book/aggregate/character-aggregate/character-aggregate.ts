import { err, ok, type Result } from "neverthrow";
import { CharacterEntity, type CharacterSnapshotType } from "../../entity";
import type { CharacterAge, CharacterCharacteristic, CharacterIconId, CharacterId, CharacterMemo, CharacterName, CharacterOccupation, GenderId, WorkId } from "../../value-object";

type CharacterReconstructParamType = {
    workId: WorkId;
    characters: CharacterEntity[];
}

type CharacterAddParamType = {
    name: CharacterName;
    iconId: CharacterIconId;
    age: CharacterAge;
    genderId: GenderId;
    occupation: CharacterOccupation;
    characteristic: CharacterCharacteristic;
    memo: CharacterMemo;
}

type CharacterUpdateParamType = {
    id: CharacterId;
    name: CharacterName;
    iconId: CharacterIconId;
    age: CharacterAge;
    genderId: GenderId;
    occupation: CharacterOccupation;
    characteristic: CharacterCharacteristic;
    memo: CharacterMemo;
}

/**
 * 登場人物の追加の失敗
 * - DUPLICATE_NAME: 削除されていない同名の登場人物がある（削除済みの同名もある場合を含む）
 * - DUPLICATE_DELETED_NAME: 削除済みの同名の登場人物だけがある（復元するか、別の名前にする必要がある）
 */
export type CharacterAddError =
    | { type: "DUPLICATE_NAME" }
    | { type: "DUPLICATE_DELETED_NAME" };

/**
 * 登場人物の更新の失敗
 * - CHARACTER_NOT_FOUND: 更新対象の登場人物が作品に存在しない、または削除済み
 * - DUPLICATE_NAME: 更新対象以外に、削除されていない同名の登場人物がある（削除済みの同名もある場合を含む）
 * - DUPLICATE_DELETED_NAME: 更新対象以外に、削除済みの同名の登場人物だけがある（復元するか、別の名前にする必要がある）
 */
export type CharacterUpdateError =
    | { type: "CHARACTER_NOT_FOUND" }
    | { type: "DUPLICATE_NAME" }
    | { type: "DUPLICATE_DELETED_NAME" };

type CharacterCopyParamType = {
    sourceWorkId: WorkId;
    characters: CharacterEntity[];
}

type CharacterCopyResultType = {
    copied: CharacterEntity[];
    skipped: CharacterEntity[];
    characters: {
        oldCharacterId: CharacterId;
        character: CharacterEntity;
    }[];
}

type CharacterAggregateSnapshotType = {
    workId: string;
    characters: CharacterSnapshotType[];
}

/**
 * 作品内の登場人物
 *
 * 不変条件:
 * - 保持する登場人物はすべて自身の作品に属すること
 *
 * 作品内の登場人物名の重複は削除済みの登場人物も対象にするため、削除済みの登場人物も保持する。
 */
export class CharacterAggregate {

    /**
     * @throws 別の作品の登場人物が含まれる場合（不変条件違反）
     */
    private constructor(private readonly _workId: WorkId,
        private _characters: CharacterEntity[]
    ) {
        const otherWorkCharacter = _characters.find((character) => character.workId.value !== _workId.value);
        if (otherWorkCharacter) {
            throw new Error(`別の作品の登場人物が含まれています。workId:${_workId.value} characterId:${otherWorkCharacter.id.value}`);
        }
    }

    /**
     * 永続化済みの値から作品内の登場人物を復元する
     *
     * 事前条件（満たさない場合は throw）:
     * - 登場人物がすべて引数の作品に属すること
     *
     * 呼び出し側の責務（集約では確認できない）:
     * - 作品に属する登場人物を、削除済みを含めてすべて渡すこと（名前の重複を正しく判定するため）
     * @param params 作品と、作品に属する登場人物（削除済みを含む）
     * @returns 渡した値をそのまま保持する作品内の登場人物
     * @throws 事前条件を満たさない場合（取得処理の不具合）
     */
    static reconstruct(params: CharacterReconstructParamType): CharacterAggregate {
        return new CharacterAggregate(
            params.workId,
            params.characters
        );
    }

    /**
     * 登場人物を追加する
     *
     * err の条件（自身は変更しない）:
     * - DUPLICATE_NAME: 削除されていない同名の登場人物があること（削除済みの同名もある場合を含む）
     * - DUPLICATE_DELETED_NAME: 削除済みの同名の登場人物だけがあること
     *
     * 事後条件:
     * - ok の場合: 自身の作品に属する、削除されていない登場人物を新しい ID を採番して1件末尾に追加する（既存の登場人物は変更しない）
     * @param params 追加する登場人物の情報
     * @returns 成功時は追加した登場人物、名前が重複する場合はその内容を持つ Result
     */
    add(params: CharacterAddParamType): Result<CharacterEntity, CharacterAddError> {
        const duplicate = this.validateName(params.name, null);
        if (duplicate.isErr()) {
            return err(duplicate.error);
        }

        const character = CharacterEntity.create({
            workId: this._workId,
            name: params.name,
            iconId: params.iconId,
            age: params.age,
            genderId: params.genderId,
            occupation: params.occupation,
            characteristic: params.characteristic,
            memo: params.memo,
        });

        this._characters = [...this._characters, character];

        return ok(character);
    }

    /**
     * 登場人物を更新する（名前・アイコン・年齢・性別・職業・特徴・メモを置き換える。ID・作品・削除フラグは変えない）
     *
     * err の条件（上から順に判定し、該当した時点で返す。自身は変更しない）:
     * - CHARACTER_NOT_FOUND: 更新対象の登場人物を保持していない、または削除済みであること
     * - DUPLICATE_NAME: 更新対象以外に、削除されていない同名の登場人物があること（削除済みの同名もある場合を含む）
     * - DUPLICATE_DELETED_NAME: 更新対象以外に、削除済みの同名の登場人物だけがあること
     *
     * 事後条件:
     * - ok の場合: 更新対象の登場人物の名前・アイコン・年齢・性別・職業・特徴・メモを引数の内容に置き換える（他の登場人物は変更しない）
     * @param params 更新対象の登場人物の ID と、更新後の登場人物の情報
     * @returns 成功時は更新後の登場人物、登場人物が見つからない・名前が重複する場合はその内容を持つ Result
     */
    update(params: CharacterUpdateParamType): Result<CharacterEntity, CharacterUpdateError> {
        const target = this._characters.find((character) => character.id.value === params.id.value && !character.deleteFlg);
        if (!target) {
            return err({ type: "CHARACTER_NOT_FOUND" });
        }

        const duplicate = this.validateName(params.name, target.id);
        if (duplicate.isErr()) {
            return err(duplicate.error);
        }

        target.update({
            name: params.name,
            iconId: params.iconId,
            age: params.age,
            genderId: params.genderId,
            occupation: params.occupation,
            characteristic: params.characteristic,
            memo: params.memo,
        });

        return ok(target);
    }

    /**
     * 作品内で登場人物名が重複しないことを確認する（削除済みの登場人物も対象にする。復元したときに重複させないため）
     * @param name 登場人物名
     * @param excludeId 判定から除外する登場人物の ID（更新対象の自身。追加時は null）
     * @returns 重複しなければ ok、重複すればその内容を持つ Result
     */
    private validateName(name: CharacterName, excludeId: CharacterId | null): Result<undefined, { type: "DUPLICATE_NAME" } | { type: "DUPLICATE_DELETED_NAME" }> {
        const duplicates = this._characters.filter((character) => {
            return character.id.value !== excludeId?.value && character.name.value === name.value;
        });

        if (duplicates.some((character) => !character.deleteFlg)) {
            return err({ type: "DUPLICATE_NAME" });
        }
        if (duplicates.length > 0) {
            return err({ type: "DUPLICATE_DELETED_NAME" });
        }

        return ok(undefined);
    }

    /**
     * 別の作品の登場人物をコピーして追加する
     *
     * 事前条件（満たさない場合は throw。自身は変更しない）:
     * - コピー元の作品が自身の作品ではないこと
     * - コピー元の登場人物がすべてコピー元の作品に属すること
     * - コピー元の登場人物がすべて削除されていないこと
     *
     * 事後条件:
     * - コピー元の登場人物のうち、保持する登場人物（削除済みを含む）と名前が重複しないものを、
     *   自身の作品に属する削除されていない登場人物として、新しい ID を採番して引数の順に末尾へ追加する
     * - 追加した登場人物の名前・アイコン・年齢・性別・職業・特徴・メモはコピー元と同じ値とする
     * - 名前が重複するコピー元の登場人物は追加しない
     * - 既存の登場人物は変更しない
     * @param params コピー元の作品と、コピーする登場人物
     * @returns コピーの結果
     * - copied: 追加した登場人物（引数の順）
     * - skipped: 名前が重複したため追加しなかったコピー元の登場人物（引数の順）
     * - characters: コピー後に保持するすべての登場人物（削除済みを含む。保持する順に1件ずつ）。
     *   oldCharacterId は、追加した登場人物ではコピー元の登場人物の ID、もともといる登場人物では自身の ID
     * @throws 事前条件を満たさない場合（呼び出し側の不具合）
     */
    copy(params: CharacterCopyParamType): CharacterCopyResultType {
        const { sourceWorkId, characters } = params;
        if (this._workId.value === sourceWorkId.value) {
            throw new Error(`同一の作品から登場人物をコピーすることはできません。sourceWorkId:${sourceWorkId.value}`);
        }

        const otherWorkCharacter = characters.find((character) => character.workId.value !== sourceWorkId.value);
        if (otherWorkCharacter) {
            throw new Error(`コピー元の作品に属さない登場人物が含まれています。sourceWorkId:${sourceWorkId.value} characterId:${otherWorkCharacter.id.value}`);
        }

        const deletedCharacter = characters.find((character) => character.deleteFlg);
        if (deletedCharacter) {
            throw new Error(`コピー元に削除済みの登場人物が含まれています。characterId:${deletedCharacter.id.value}`);
        }

        const characterNameSet = new Set(this._characters.map((character) => character.name.value));
        const copied: CharacterEntity[] = [];
        const skipped: CharacterEntity[] = [];
        const copiedCharacters: { oldCharacterId: CharacterId; character: CharacterEntity; }[] = [];
        for (const character of characters) {
            // 既存の登場人物（削除済みを含む）と名前が重複する登場人物はスキップ
            if (characterNameSet.has(character.name.value)) {
                skipped.push(character);
                continue;
            }

            const newCharacter = CharacterEntity.create({
                workId: this._workId,
                name: character.name,
                iconId: character.iconId,
                age: character.age,
                genderId: character.genderId,
                occupation: character.occupation,
                characteristic: character.characteristic,
                memo: character.memo
            });
            copied.push(newCharacter);

            copiedCharacters.push({
                oldCharacterId: character.id,
                character: newCharacter,
            });
        }

        const allCharacters = [...this._characters.map((character) => {
            return {
                oldCharacterId: character.id,
                character,
            }
        }), ...copiedCharacters];
        this._characters = [...this._characters, ...copied];
        return { copied, skipped, characters: allCharacters };
    }

    /**
     * スナップショットを作成
     * @returns 作品と、保持する登場人物の値（削除済みを含む）
     */
    toSnapshot(): CharacterAggregateSnapshotType {
        return {
            workId: this._workId.value,
            characters: this._characters.map((character) => character.toSnapshot())
        }
    }
}
