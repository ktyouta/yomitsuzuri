import { type CharacterDetailType } from "../api/get-character";
import { type UpdateCharacterRequestBodyType } from "../api/update-character";
import { type CreateCharacterFormType, GENDER_UNSELECTED } from "./create-character-request-type";

// 編集のフォームは追加と同じ項目・検証のため、追加のスキーマとフォームの型を使う（検証が分かれたら分ける）
export { CreateCharacterFormSchema as UpdateCharacterFormSchema } from "./create-character-request-type";
export type UpdateCharacterFormType = CreateCharacterFormType;

/**
 * 登場人物詳細を、編集フォームの初期値にする
 * @param character 登場人物詳細
 * @returns フォームの初期値（未設定の任意項目は空文字。性別が未設定、または性別のマスタが削除済みで表示名がない場合は未選択）
 */
export function toUpdateCharacterFormValues(character: CharacterDetailType): UpdateCharacterFormType {
    return {
        name: character.name,
        iconId: character.iconId,
        age: character.age ?? "",
        // 削除済みの性別は選択肢になく、そのまま送ると無効な性別として拒否されるため、未選択にする
        genderId: character.genderId === null || character.genderLabel === null ? GENDER_UNSELECTED : String(character.genderId),
        occupation: character.occupation ?? "",
        characteristic: character.characteristic ?? "",
        memo: character.memo ?? "",
    };
}

/**
 * 任意項目の値を、API に送る値にする
 * @param value フォームの値
 * @returns 前後の空白を除いて空なら null、それ以外は入力のまま
 */
function toOptionalValue(value: string): string | null {
    return value.trim() === "" ? null : value;
}

/**
 * フォームの値（検証済み）を、登場人物更新 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 登場人物更新 API のリクエストボディ（未入力の任意項目と、未選択の性別は null）
 */
export function toUpdateCharacterRequestBody(values: UpdateCharacterFormType): UpdateCharacterRequestBodyType {
    return {
        name: values.name,
        iconId: values.iconId,
        age: toOptionalValue(values.age),
        genderId: values.genderId === GENDER_UNSELECTED ? null : Number(values.genderId),
        occupation: toOptionalValue(values.occupation),
        characteristic: toOptionalValue(values.characteristic),
        memo: toOptionalValue(values.memo),
    };
}
