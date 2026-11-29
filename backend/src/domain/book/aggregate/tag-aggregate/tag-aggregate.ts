import { err, ok, type Result } from "neverthrow";
import { TagEntity, type TagSnapshotType } from "../../entity";
import { type TagName } from "../../value-object";

/**
 * 追加するタグの指定
 * - 既存のタグ: ID だけを持つ（名前は保持しているタグのものを使う）
 * - 新規のタグ: ID を持たず（null）、名前を持つ
 */
export type AddTagItemType =
    | { id: string }
    | { id: null; name: TagName };

type AddTagParamType = {
    tags: AddTagItemType[];
};

type AddTagResultType = {
    created: TagEntity[];
    tags: TagEntity[];
};

/**
 * タグの追加の失敗
 * - INVALID_TAG_ID: 指定した ID のタグが存在しない
 * - EXISTING_TAG_NAME: 新規のタグの名前が、既存のタグと重複する
 * - DUPLICATE_TAG_NAME: 新規のタグの名前が、他の新規のタグと重複する
 */
export type TagAddError =
    | { type: "INVALID_TAG_ID" }
    | { type: "EXISTING_TAG_NAME"; names: string[] }
    | { type: "DUPLICATE_TAG_NAME"; names: string[] };

/**
 * ユーザーのタグの一覧
 */
export class TagAggregate {

    private constructor(private _value: TagEntity[]) { }

    /**
     * 永続化済みの値からタグの一覧を復元する
     * @param tags ユーザーのタグ
     * @returns 引数のタグをそのまま保持するタグの一覧
     */
    static reconstruct(tags: TagEntity[]) {
        return new TagAggregate(tags);
    }

    /**
     * タグを追加する
     *
     * 事前条件（満たさない場合は err。上から順に判定し、最初に満たさないものだけを返す）:
     * - INVALID_TAG_ID: ID を持つタグは、すべて保持するタグに存在すること
     * - EXISTING_TAG_NAME: ID を持たないタグの名前は、保持するタグと重複しないこと。重複したタグ名を返す
     * - DUPLICATE_TAG_NAME: ID を持たないタグの名前は、ID を持たない他のタグと重複しないこと。重複したタグ名を返す
     *
     * 事後条件:
     * - ID を持たないタグを、新しい ID を採番して保持するタグに加える
     * - ID を持つタグは、保持するタグをそのまま返す
     * - err の場合は、保持するタグを変更しない
     * @param params.tags 追加するタグ（ID だけを持つものは既存のタグ、ID が null で名前を持つものは新規のタグ）
     * @returns 成功時は新規に作成したタグ（created）と、引数の順に並べた指定のタグ（tags。新規のタグは created と同じもの）、事前条件を満たさない場合はその内容を持つ Result
     * @throws 存在を確認した既存のタグが見つからない場合（自分たちの不具合）
     */
    add(params: AddTagParamType): Result<AddTagResultType, TagAddError> {
        const { tags } = params;
        const tagById = new Map(this._value.map((tag) => [tag.id.value, tag]));
        const tagNames = new Set(this._value.map((tag) => tag.name.value));
        const existTagIds: string[] = [];
        const newTagNames: TagName[] = [];

        for (const tag of tags) {
            if (tag.id === null) {
                newTagNames.push(tag.name);
            } else {
                existTagIds.push(tag.id);
            }
        }

        // IDの存在チェック
        if (existTagIds.some((id) => !tagById.has(id))) {
            return err({ type: "INVALID_TAG_ID" });
        }

        // タグ名重複チェック（既存のタグとの重複と、新規のタグ同士の重複）
        const seenNames = new Set<string>();
        const duplicateExistNames = new Set<string>();
        const duplicateInputNames = new Set<string>();
        for (const name of newTagNames) {
            if (tagNames.has(name.value)) {
                duplicateExistNames.add(name.value);
            }
            if (seenNames.has(name.value)) {
                duplicateInputNames.add(name.value);
            }
            seenNames.add(name.value);
        }

        if (duplicateExistNames.size > 0) {
            return err({ type: "EXISTING_TAG_NAME", names: [...duplicateExistNames] });
        }

        if (duplicateInputNames.size > 0) {
            return err({ type: "DUPLICATE_TAG_NAME", names: [...duplicateInputNames] });
        }

        const created: TagEntity[] = [];
        const resolved: TagEntity[] = [];

        for (const tag of tags) {
            let tagEntity: TagEntity;
            if (tag.id === null) {
                tagEntity = TagEntity.create({ name: tag.name });
                created.push(tagEntity);
            } else {
                const existsTag = tagById.get(tag.id);
                if (!existsTag) {
                    throw new Error(`存在確認済みのタグが見つかりません。tagId:${tag.id}`);
                }
                tagEntity = existsTag;
            }
            resolved.push(tagEntity);
        }

        this._value = [...this._value, ...created];
        return ok({ created, tags: resolved });
    }

    /**
     * スナップショットを作成
     * @returns 保持するタグの値
     */
    toSnapshot(): TagSnapshotType[] {
        return this._value.map((value) => value.toSnapshot());
    }
}
