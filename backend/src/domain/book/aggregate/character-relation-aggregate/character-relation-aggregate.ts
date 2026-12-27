import { err, ok, type Result } from "neverthrow";
import { CharacterRelationEntity, type CharacterEntity, type CharacterRelationError, type CharacterRelationSnapshotType } from "../../entity";
import type { CharacterId, CharacterName, CharacterRelationId, CharacterRelationName, WorkId } from "../../value-object";

type CharacterRelationReconstructParamType = {
    workId: WorkId;
    relations: CharacterRelationEntity[];
}

type CharacterRelationAddParamType = {
    characterId: CharacterId;
    targetCharacterId: CharacterId;
    relationName: CharacterRelationName;
}

type CharacterRelationUpdateParamType = {
    characterRelationId: CharacterRelationId;
    characterId: CharacterId;
    targetCharacterId: CharacterId;
    relationName: CharacterRelationName;
}

/**
 * 人物関係の追加の失敗
 * - CHARACTER_RELATION_SELF: 人物と相手が同じ
 * - DUPLICATE_RELATION: 削除されていない同じ関係がある
 * - DUPLICATE_DELETED_RELATION: 削除済みの同じ関係だけがある（復元するか、別の関係にする必要がある）
 */
export type CharacterRelationAddError =
    | CharacterRelationError
    | { type: "DUPLICATE_RELATION" }
    | { type: "DUPLICATE_DELETED_RELATION" };

/**
 * 人物関係の更新の失敗
 * - CHARACTER_RELATION_NOT_FOUND: 更新対象の人物関係が作品に存在しない、または削除済み
 * - CHARACTER_RELATION_SELF: 更新後の人物と相手が同じ
 * - DUPLICATE_RELATION: 更新対象以外に、削除されていない同じ関係がある
 * - DUPLICATE_DELETED_RELATION: 更新対象以外に、削除済みの同じ関係だけがある（復元するか、別の関係にする必要がある）
 */
export type CharacterRelationUpdateError =
    | { type: "CHARACTER_RELATION_NOT_FOUND" }
    | { type: "DUPLICATE_RELATION" }
    | { type: "DUPLICATE_DELETED_RELATION" }
    | CharacterRelationError;

type CharacterRelationCopyParamType = {
    sourceWorkId: WorkId;
    characters: {
        character: CharacterEntity;
        oldCharacterId: CharacterId;
    }[];
    skippedCharacters: CharacterEntity[];
    relations: CharacterRelationEntity[];
}

type CharacterRelationAggregateSnapshotType = {
    workId: string;
    relations: CharacterRelationSnapshotType[];
}

/**
 * 作品内の人物関係
 *
 * 不変条件:
 * - 保持する人物関係はすべて自身の作品に属すること
 *
 * 人物関係の重複は削除済みの人物関係も対象にするため、削除済みの人物関係も保持する。
 */
export class CharacterRelationAggregate {

    /**
     * @throws 別の作品の人物関係が含まれる場合（不変条件違反）
     */
    private constructor(private readonly _workId: WorkId,
        private _relations: CharacterRelationEntity[],
    ) {
        const otherWorkRelation = _relations.find((relation) => relation.workId.value !== _workId.value);
        if (otherWorkRelation) {
            throw new Error(`別の作品の人物関係が含まれています。workId:${_workId.value} characterRelationId:${otherWorkRelation.id.value}`);
        }
    }

    get workId() {
        return this._workId;
    }

    /**
     * 永続化済みの値から作品内の人物関係を復元する
     *
     * 事前条件（満たさない場合は throw）:
     * - 人物関係がすべて渡した作品に属すること
     *
     * 呼び出し側の責務（集約では確認できない）:
     * - 作品に属する人物関係を、削除済みを含めてすべて渡すこと（人物関係の重複を正しく判定するため）
     * @param params 作品と、作品に属する人物関係（削除済みを含む）
     * @returns 渡した値をそのまま保持する作品内の人物関係
     * @throws 事前条件を満たさない場合（取得処理の不具合）
     */
    static reconstruct(params: CharacterRelationReconstructParamType) {
        return new CharacterRelationAggregate(
            params.workId,
            params.relations,
        );
    }

    /**
     * 別の作品の人物関係をコピーして追加する
     *
     * 事前条件（満たさない場合は throw。自身は変更しない）:
     * - コピー元の作品が自身の作品ではないこと
     * - コピー元の人物関係がすべてコピー元の作品に属すること
     * - コピー元の人物関係がすべて削除されていないこと
     * - characters の登場人物がすべて自身の作品に属すること
     * - skippedCharacters の登場人物がすべてコピー元の作品に属すること
     * - 保持する人物関係（削除済みを含む）の人物・相手が、すべて characters に含まれること
     * - コピー元の人物関係の人物・相手が、すべて characters（oldCharacterId）または skippedCharacters に含まれること
     * - 追加する人物関係の人物・相手と同名の登場人物が、characters に含まれること
     * - 追加する人物関係の人物と相手が、自身の作品で別の登場人物になること
     *
     * 事後条件:
     * - コピー元の人物関係のうち、保持する人物関係（削除済みを含む）と重複しないものを、
     *   自身の作品に属する削除されていない人物関係として、新しい ID を採番して引数の順に末尾へ追加する
     * - 同じ名前の2人の間（向きを問わない）で、関係名が同じものを重複とする
     * - 人物または相手が、自身の作品で削除済みの登場人物になる人物関係は追加しない
     * - 追加した人物関係の人物・相手は、コピー元の人物・相手と同名の、自身の作品の登場人物とする
     * - 追加した人物関係の向き・関係名はコピー元と同じとする
     * - 既存の人物関係は変更しない
     * @param params コピー元の作品・登場人物・コピーする人物関係。登場人物は次のとおり渡す
     * - characters: 自身の作品のすべての登場人物（コピーで追加したもの・削除済みを含む）。
     *   oldCharacterId は、コピーで追加した登場人物ではコピー元の登場人物の ID、もともといる登場人物では自身の ID
     * - skippedCharacters: 名前が重複したためコピーしなかった、コピー元の登場人物
     * @returns 追加した人物関係（引数の順）
     * @throws 事前条件を満たさない場合（呼び出し側の不具合）
     */
    copy(params: CharacterRelationCopyParamType) {
        const { sourceWorkId, characters, skippedCharacters, relations } = params;
        if (this._workId.value === sourceWorkId.value) {
            throw new Error(`同一の作品から人物関係をコピーすることはできません。sourceWorkId:${sourceWorkId.value}`);
        }

        const otherWorkCharacterRelation = relations.find((relation) => relation.workId.value !== sourceWorkId.value);
        if (otherWorkCharacterRelation) {
            throw new Error(`コピー元の作品に属さない人物関係が含まれています。sourceWorkId:${sourceWorkId.value} characterRelationId:${otherWorkCharacterRelation.id.value}`);
        }

        const deletedCharacterRelation = relations.find((relation) => relation.deleteFlg);
        if (deletedCharacterRelation) {
            throw new Error(`コピー元に削除済みの人物関係が含まれています。characterRelationId:${deletedCharacterRelation.id.value}`);
        }

        const otherWorkCharacter = characters.find(({ character }) => character.workId.value !== this._workId.value);
        if (otherWorkCharacter) {
            throw new Error(`コピー先の作品に属さない登場人物が含まれています。workId:${this._workId.value} characterId:${otherWorkCharacter.character.id.value}`);
        }

        const otherWorkSkippedCharacter = skippedCharacters.find((character) => character.workId.value !== sourceWorkId.value);
        if (otherWorkSkippedCharacter) {
            throw new Error(`コピーしなかった登場人物に、コピー元の作品に属さない登場人物が含まれています。sourceWorkId:${sourceWorkId.value} characterId:${otherWorkSkippedCharacter.id.value}`);
        }

        const characterMap = new Map(characters.map((character) => {
            return [character.oldCharacterId.value, character];
        }));
        const skippedCharacterMap = new Map(skippedCharacters.map((character) => {
            return [character.id.value, character];
        }));
        const characterNameMap = new Map(characters.map((character) => {
            return [character.character.name.value, character];
        }));
        const relationMap = new Map(this._relations.map((relation) => {
            const character = characterMap.get(relation.characterId.value);
            const targetCharacter = characterMap.get(relation.targetCharacterId.value);
            if (!character || !targetCharacter) {
                throw new Error(`コピー先の人物関係の人物または相手が、渡された登場人物に含まれていません。characterRelationId:${relation.id.value}`);
            }
            return [CharacterRelationAggregate.toRelationKey(character.character.name, targetCharacter.character.name, relation.relationName), relation];
        }));
        const relationReverseMap = new Map(this._relations.map((relation) => {
            const character = characterMap.get(relation.characterId.value);
            const targetCharacter = characterMap.get(relation.targetCharacterId.value);
            if (!character || !targetCharacter) {
                throw new Error(`コピー先の人物関係の人物または相手が、渡された登場人物に含まれていません。characterRelationId:${relation.id.value}`);
            }
            return [CharacterRelationAggregate.toRelationKey(targetCharacter.character.name, character.character.name, relation.relationName), relation];
        }));

        const copied = relations.flatMap((relation) => {
            const characterId = relation.characterId.value;
            let character = characterMap.get(characterId)?.character;
            if (!character) {
                character = skippedCharacterMap.get(characterId);
            }
            if (!character) {
                throw new Error(`コピー元の人物関係の人物が、渡された登場人物に含まれていません。characterRelationId:${relation.id.value} characterId:${characterId}`);
            }

            const targetCharacterId = relation.targetCharacterId.value;
            let targetCharacter = characterMap.get(targetCharacterId)?.character;
            if (!targetCharacter) {
                targetCharacter = skippedCharacterMap.get(targetCharacterId);
            }
            if (!targetCharacter) {
                throw new Error(`コピー元の人物関係の相手が、渡された登場人物に含まれていません。characterRelationId:${relation.id.value} targetCharacterId:${targetCharacterId}`);
            }

            const relationKey = CharacterRelationAggregate.toRelationKey(character.name, targetCharacter.name, relation.relationName);
            // 同じ2人の間に同じ関係名の関係があれば、向きを問わずスキップ
            if (relationMap.has(relationKey) || relationReverseMap.has(relationKey)) {
                return [];
            }

            const newCharacter = characterNameMap.get(character.name.value)?.character;
            const newTargetCharacter = characterNameMap.get(targetCharacter.name.value)?.character;
            if (!newCharacter || !newTargetCharacter) {
                throw new Error(`コピー元の人物関係の人物または相手と同名の登場人物が、コピー先の登場人物に含まれていません。characterRelationId:${relation.id.value}`);
            }
            // コピー先で削除済みの登場人物が関わる関係はコピーしない
            if (newCharacter.deleteFlg || newTargetCharacter.deleteFlg) {
                return [];
            }
            const newRelationResult = CharacterRelationEntity.create({
                workId: this._workId,
                characterId: newCharacter.id,
                targetCharacterId: newTargetCharacter.id,
                relationName: relation.relationName,
            });

            if (newRelationResult.isErr()) {
                throw new Error(`人物と相手がコピー先で同じ登場人物になるため、人物関係をコピーできません。characterRelationId:${relation.id.value}`);
            }

            return newRelationResult.value;
        });

        this._relations = [...this._relations, ...copied];
        return copied;
    }

    /**
     * 人物関係を追加する
     *
     * 事前条件（自身は登場人物を保持しないため、ここでは判定しない。呼び出し側で確認する）:
     * - 人物・相手が、自身の作品の削除されていない登場人物であること
     *
     * 事後条件:
     * - 同じ2人の間（向きを問わない）で関係名が同じものを重複とし、保持する人物関係と重複する場合は追加しない
     *   - 削除されていないものと重複する場合は DUPLICATE_RELATION を返す（削除済みのものとも重複する場合を含む）
     *   - 削除済みのものだけと重複する場合は DUPLICATE_DELETED_RELATION を返す
     * - 人物と相手が同じ場合は CHARACTER_RELATION_SELF を返し、追加しない
     * - それ以外は、自身の作品に属する削除されていない人物関係として、新しい ID を採番して末尾へ追加する
     * - 既存の人物関係は変更しない
     * @param params 追加する人物関係の人物・相手・関係名
     * @returns 成功時は追加した人物関係。追加しない場合はその理由
     */
    add(params: CharacterRelationAddParamType): Result<CharacterRelationEntity, CharacterRelationAddError> {
        const duplicate = this.validateDuplicate(params.characterId, params.targetCharacterId, params.relationName, null);
        if (duplicate.isErr()) {
            return err(duplicate.error);
        }

        const relationResult = CharacterRelationEntity.create({
            workId: this._workId,
            characterId: params.characterId,
            targetCharacterId: params.targetCharacterId,
            relationName: params.relationName,
        });
        // 人物と相手が同じ登場人物かを判定
        if (relationResult.isErr()) {
            return err(relationResult.error);
        }

        const newRelation = relationResult.value;
        this._relations = [...this._relations, newRelation];
        return ok(newRelation);
    }

    /**
     * 人物関係を更新する（人物・相手・関係名を置き換える。ID・作品・削除フラグは変えない）
     *
     * 事前条件（自身は登場人物を保持しないため、ここでは判定しない。呼び出し側で確認する）:
     * - 更新後の人物・相手が、自身の作品の削除されていない登場人物であること
     *
     * err の条件（上から順に判定し、該当した時点で返す。自身は変更しない）:
     * - CHARACTER_RELATION_NOT_FOUND: 更新対象の人物関係を保持していない、または削除済みであること
     * - DUPLICATE_RELATION: 更新対象以外に、更新後と同じ2人の間（向きを問わない）で関係名が同じ、削除されていない人物関係があること（削除済みの同じ関係もある場合を含む）
     * - DUPLICATE_DELETED_RELATION: 更新対象以外に、更新後と同じ2人の間（向きを問わない）で関係名が同じ、削除済みの人物関係だけがあること
     * - CHARACTER_RELATION_SELF: 更新後の人物と相手が同じであること
     *
     * 事後条件:
     * - ok の場合: 更新対象の人物・相手・関係名を引数の内容に置き換える（他の人物関係は変更しない）
     * @param params 更新対象の人物関係の ID と、更新後の人物・相手・関係名
     * @returns 成功時は更新後の人物関係。更新しない場合はその理由
     */
    update(params: CharacterRelationUpdateParamType): Result<CharacterRelationEntity, CharacterRelationUpdateError> {
        const { characterRelationId, characterId, targetCharacterId, relationName } = params;
        const characterRelation = this._relations.find((relation) => relation.id.value === characterRelationId.value && !relation.deleteFlg);
        if (!characterRelation) {
            return err({ type: "CHARACTER_RELATION_NOT_FOUND" });
        }

        const duplicate = this.validateDuplicate(characterId, targetCharacterId, relationName, characterRelation.id);
        if (duplicate.isErr()) {
            return err(duplicate.error);
        }

        const updateResult = characterRelation.update({
            characterId,
            targetCharacterId,
            relationName,
        });
        // 人物と相手が同じ登場人物かを判定
        if (updateResult.isErr()) {
            return err(updateResult.error);
        }

        return ok(characterRelation);
    }

    /**
     * 作品内で人物関係が重複しないことを確認する（削除済みの人物関係も対象にする。復元したときに重複させないため）
     * 同じ2人の間（向きを問わない）で、関係名が同じものを重複とする
     * @param characterId 人物の ID
     * @param targetCharacterId 相手の ID
     * @param relationName 関係名
     * @param excludeId 判定から除外する人物関係の ID（更新対象の自身。追加時は null）
     * @returns 重複しなければ ok、重複すればその内容を持つ Result
     */
    private validateDuplicate(characterId: CharacterId, targetCharacterId: CharacterId, relationName: CharacterRelationName, excludeId: CharacterRelationId | null): Result<undefined, { type: "DUPLICATE_RELATION" } | { type: "DUPLICATE_DELETED_RELATION" }> {
        const duplicateRelations = this._relations.filter((relation) => {
            const isMatchRelation = relation.characterId.value === characterId.value && relation.targetCharacterId.value === targetCharacterId.value;
            const isMatchReverseRelation = relation.targetCharacterId.value === characterId.value && relation.characterId.value === targetCharacterId.value;
            return relation.id.value !== excludeId?.value && (isMatchRelation || isMatchReverseRelation) && relation.relationName.value === relationName.value;
        });
        if (duplicateRelations.some((relation) => !relation.deleteFlg)) {
            return err({ type: "DUPLICATE_RELATION" });
        }
        if (duplicateRelations.length > 0) {
            return err({ type: "DUPLICATE_DELETED_RELATION" });
        }

        return ok(undefined);
    }

    /**
     * スナップショットを作成
     * @returns 作品と、保持する人物関係の値（削除済みを含む）
     */
    toSnapshot(): CharacterRelationAggregateSnapshotType {
        return {
            workId: this._workId.value,
            relations: this._relations.map((relation) => relation.toSnapshot()),
        };
    }

    /**
     * 人物関係の重複判定に使うキーを作る
     * 名前・関係名に区切り文字が含まれても別の関係と同じキーにならないよう、JSON 形式にする
     * @param characterName 人物の名前
     * @param targetCharacterName 相手の名前
     * @param relationName 関係名
     * @returns 人物・相手・関係名の組ごとに異なるキー
     */
    private static toRelationKey(characterName: CharacterName, targetCharacterName: CharacterName, relationName: CharacterRelationName): string {
        return JSON.stringify([characterName.value, targetCharacterName.value, relationName.value]);
    }
}