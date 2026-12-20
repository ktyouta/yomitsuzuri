import { CharacterEntity, type CharacterSnapshotType } from "../../entity";
import type { WorkId } from "../../value-object";

type CharacterReconstructParamType = {
    workId: WorkId;
    characters: CharacterEntity[];
}

type CharacterCopyParamType = {
    sourceWorkId: WorkId;
    characters: CharacterEntity[];
}

type CharacterCopyResultType = {
    copied: CharacterEntity[];
    skipped: CharacterEntity[];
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
     * - 追加した登場人物の名前・年齢・性別・職業・特徴・メモはコピー元と同じ値とする
     * - 名前が重複するコピー元の登場人物は追加しない
     * - 既存の登場人物は変更しない
     * @param params コピー元の作品と、コピーする登場人物
     * @returns copied: 追加した登場人物（引数の順）、skipped: 名前が重複したため追加しなかったコピー元の登場人物（引数の順）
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
        for (const character of characters) {
            // 既存の登場人物（削除済みを含む）と名前が重複する登場人物はスキップ
            if (characterNameSet.has(character.name.value)) {
                skipped.push(character);
                continue;
            }

            copied.push(CharacterEntity.create({
                workId: this._workId,
                name: character.name,
                age: character.age,
                genderId: character.genderId,
                occupation: character.occupation,
                characteristic: character.characteristic,
                memo: character.memo
            }));
        }

        this._characters = [...this._characters, ...copied];
        return { copied, skipped };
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
