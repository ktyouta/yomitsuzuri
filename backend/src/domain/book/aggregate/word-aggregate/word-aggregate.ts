import { err, ok, type Result } from "neverthrow";
import { WordEntity, type WordSnapshotType } from "../../entity";
import type { WordId, WordMemo, WordPage, WordText, WorkId } from "../../value-object";

type WordReconstructParamType = {
    workId: WorkId;
    words: WordEntity[];
}

type WordAddParamType = {
    text: WordText;
    memo: WordMemo;
    page: WordPage;
}

type WordUpdateParamType = {
    id: WordId;
    text: WordText;
    memo: WordMemo;
    page: WordPage;
}

/**
 * ワードの追加の失敗
 * - DUPLICATE_TEXT: 削除されていない同じワードがある（削除済みの同じワードもある場合を含む）
 * - DUPLICATE_DELETED_TEXT: 削除済みの同じワードだけがある（復元するか、別のワードにする必要がある）
 */
export type WordAddError =
    | { type: "DUPLICATE_TEXT" }
    | { type: "DUPLICATE_DELETED_TEXT" };

/**
 * ワードの更新の失敗
 * - WORD_NOT_FOUND: 更新対象のワードが作品に存在しない、または削除済み
 * - DUPLICATE_TEXT: 更新対象以外に、削除されていない同じワードがある（削除済みの同じワードもある場合を含む）
 * - DUPLICATE_DELETED_TEXT: 更新対象以外に、削除済みの同じワードだけがある（復元するか、別のワードにする必要がある）
 */
export type WordUpdateError =
    | { type: "WORD_NOT_FOUND" }
    | { type: "DUPLICATE_TEXT" }
    | { type: "DUPLICATE_DELETED_TEXT" };

type WordCopyParamType = {
    sourceWorkId: WorkId;
    words: WordEntity[];
}

type WordCopyResultType = {
    copied: WordEntity[];
    skipped: WordEntity[];
}

type WordAggregateSnapshotType = {
    workId: string;
    words: WordSnapshotType[];
}

/**
 * 作品内のワード
 *
 * 不変条件:
 * - 保持するワードはすべて自身の作品に属すること
 *
 * 作品内のワードの重複は削除済みのワードも対象にするため、削除済みのワードも保持する。
 */
export class WordAggregate {

    /**
     * @throws 別の作品のワードが含まれる場合（不変条件違反）
     */
    private constructor(private readonly _workId: WorkId,
        private _words: WordEntity[]
    ) {
        const otherWorkWord = _words.find((word) => word.workId.value !== _workId.value);
        if (otherWorkWord) {
            throw new Error(`別の作品のワードが含まれています。workId:${_workId.value} wordId:${otherWorkWord.id.value}`);
        }
    }

    /**
     * 永続化済みの値から作品内のワードを復元する
     *
     * 事前条件（満たさない場合は throw）:
     * - ワードがすべて引数の作品に属すること
     *
     * 呼び出し側の責務（集約では確認できない）:
     * - 作品に属するワードを、削除済みを含めてすべて渡すこと（ワードの重複を正しく判定するため）
     * @param params 作品と、作品に属するワード（削除済みを含む）
     * @returns 渡した値をそのまま保持する作品内のワード
     * @throws 事前条件を満たさない場合（取得処理の不具合）
     */
    static reconstruct(params: WordReconstructParamType): WordAggregate {
        return new WordAggregate(
            params.workId,
            params.words
        );
    }

    /**
     * ワードを追加する
     *
     * err の条件（自身は変更しない）:
     * - DUPLICATE_TEXT: 削除されていない同じワードがあること（削除済みの同じワードもある場合を含む）
     * - DUPLICATE_DELETED_TEXT: 削除済みの同じワードだけがあること
     *
     * 事後条件:
     * - ok の場合: 自身の作品に属する、削除されていないワードを新しい ID を採番して1件末尾に追加する（既存のワードは変更しない）
     * @param params 追加するワードの情報
     * @returns 成功時は追加したワード、ワードが重複する場合はその内容を持つ Result
     */
    add(params: WordAddParamType): Result<WordEntity, WordAddError> {
        const duplicate = this.validateText(params.text, null);
        if (duplicate.isErr()) {
            return err(duplicate.error);
        }

        const word = WordEntity.create({
            workId: this._workId,
            text: params.text,
            memo: params.memo,
            page: params.page,
        });

        this._words = [...this._words, word];

        return ok(word);
    }

    /**
     * ワードを更新する（ワード・メモ・ページを置き換える。ID・作品・削除フラグは変えない）
     *
     * err の条件（上から順に判定し、該当した時点で返す。自身は変更しない）:
     * - WORD_NOT_FOUND: 更新対象のワードを保持していない、または削除済みであること
     *   （ワードの取得から作品内のワードの取得までの間に、他の操作で削除される場合があるため）
     * - DUPLICATE_TEXT: 更新対象以外に、削除されていない同じワードがあること（削除済みの同じワードもある場合を含む）
     * - DUPLICATE_DELETED_TEXT: 更新対象以外に、削除済みの同じワードだけがあること
     *
     * 事後条件:
     * - ok の場合: 更新対象のワードのワード・メモ・ページを引数の内容に置き換える（他のワードは変更しない）
     * @param params 更新対象のワードの ID と、更新後のワードの情報
     * @returns 成功時は更新後のワード、ワードが見つからない・ワードが重複する場合はその内容を持つ Result
     */
    update(params: WordUpdateParamType): Result<WordEntity, WordUpdateError> {
        const target = this._words.find((word) => word.id.value === params.id.value && !word.deleteFlg);
        if (!target) {
            return err({ type: "WORD_NOT_FOUND" });
        }

        const duplicate = this.validateText(params.text, target.id);
        if (duplicate.isErr()) {
            return err(duplicate.error);
        }

        target.update({
            text: params.text,
            memo: params.memo,
            page: params.page,
        });

        return ok(target);
    }

    /**
     * 作品内でワードが重複しないことを確認する（削除済みのワードも対象にする。復元したときに重複させないため）
     * @param text ワード
     * @param excludeId 判定から除外するワードの ID（更新対象の自身。追加時は null）
     * @returns 重複しなければ ok、重複すればその内容を持つ Result
     */
    private validateText(text: WordText, excludeId: WordId | null): Result<undefined, { type: "DUPLICATE_TEXT" } | { type: "DUPLICATE_DELETED_TEXT" }> {
        const duplicates = this._words.filter((word) => {
            return word.id.value !== excludeId?.value && word.text.value === text.value;
        });

        if (duplicates.some((word) => !word.deleteFlg)) {
            return err({ type: "DUPLICATE_TEXT" });
        }
        if (duplicates.length > 0) {
            return err({ type: "DUPLICATE_DELETED_TEXT" });
        }

        return ok(undefined);
    }

    /**
     * 別の作品のワードをコピーして追加する
     *
     * 事前条件（満たさない場合は throw。自身は変更しない）:
     * - コピー元の作品が自身の作品ではないこと
     * - コピー元のワードがすべてコピー元の作品に属すること
     * - コピー元のワードがすべて削除されていないこと
     *
     * 事後条件:
     * - コピー元のワードのうち、保持するワード（削除済みを含む）と重複しないものを、
     *   自身の作品に属する削除されていないワードとして、新しい ID を採番して引数の順に末尾へ追加する
     * - 追加したワードのワード・メモ・ページはコピー元と同じ値とする
     * - 保持するワードと重複するコピー元のワードは追加しない
     * - 既存のワードは変更しない
     * @param params コピー元の作品と、コピーするワード
     * @returns copied: 追加したワード（引数の順）、skipped: 重複したため追加しなかったコピー元のワード（引数の順）
     * @throws 事前条件を満たさない場合（呼び出し側の不具合）
     */
    copy(params: WordCopyParamType): WordCopyResultType {
        const { sourceWorkId, words } = params;
        if (this._workId.value === sourceWorkId.value) {
            throw new Error(`同一の作品からワードをコピーすることはできません。sourceWorkId:${sourceWorkId.value}`);
        }

        const otherWorkWord = words.find((word) => word.workId.value !== sourceWorkId.value);
        if (otherWorkWord) {
            throw new Error(`コピー元の作品に属さないワードが含まれています。sourceWorkId:${sourceWorkId.value} wordId:${otherWorkWord.id.value}`);
        }

        const deletedWord = words.find((word) => word.deleteFlg);
        if (deletedWord) {
            throw new Error(`コピー元に削除済みのワードが含まれています。wordId:${deletedWord.id.value}`);
        }

        const wordTextSet = new Set(this._words.map((word) => word.text.value));
        const copied: WordEntity[] = [];
        const skipped: WordEntity[] = [];
        for (const word of words) {
            // 既存のワード（削除済みを含む）と重複するワードはスキップ
            if (wordTextSet.has(word.text.value)) {
                skipped.push(word);
                continue;
            }

            copied.push(WordEntity.create({
                workId: this._workId,
                text: word.text,
                memo: word.memo,
                page: word.page,
            }));
        }

        this._words = [...this._words, ...copied];
        return { copied, skipped };
    }

    /**
     * スナップショットを作成
     * @returns 作品と、保持するワードの値（削除済みを含む）
     */
    toSnapshot(): WordAggregateSnapshotType {
        return {
            workId: this._workId.value,
            words: this._words.map((word) => word.toSnapshot())
        }
    }
}
