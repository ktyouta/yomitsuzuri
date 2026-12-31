import { z } from "zod";
import { type CreateCharacterRequestBodyType } from "../api/create-character";
import {
    CHARACTER_AGE_MAX_LENGTH,
    CHARACTER_CHARACTERISTIC_MAX_LENGTH,
    CHARACTER_MEMO_MAX_LENGTH,
    CHARACTER_NAME_MAX_LENGTH,
    CHARACTER_OCCUPATION_MAX_LENGTH,
} from "../constants/character-field-limit";

// 性別の「未選択」の値（選択欄の値は文字列のため、空文字で未選択を表す）
export const GENDER_UNSELECTED = "";

/**
 * 任意項目の文字数の検証を作る（バックエンドと同じく前後の空白を除いた長さで判定する）
 * @param label エラーメッセージに出す項目名
 * @param maxLength 上限の文字数
 * @returns 任意項目の検証
 */
function optionalText(label: string, maxLength: number) {
    return z.string()
        .refine((value) => value.trim().length <= maxLength, `${label}は${maxLength}文字以内で入力してください`);
}

export const CreateCharacterFormSchema = z.object({
    name: z.string()
        .refine((name) => name.trim() !== "", "名前を入力してください")
        .refine((name) => name.trim().length <= CHARACTER_NAME_MAX_LENGTH, `名前は${CHARACTER_NAME_MAX_LENGTH}文字以内で入力してください`),
    iconId: z.number(),
    age: optionalText("年齢", CHARACTER_AGE_MAX_LENGTH),
    genderId: z.string(),
    occupation: optionalText("職業", CHARACTER_OCCUPATION_MAX_LENGTH),
    characteristic: optionalText("特徴", CHARACTER_CHARACTERISTIC_MAX_LENGTH),
    memo: optionalText("メモ", CHARACTER_MEMO_MAX_LENGTH),
});

export type CreateCharacterFormType = z.infer<typeof CreateCharacterFormSchema>;

/**
 * 任意項目の値を、API に送る値にする
 * @param value フォームの値
 * @returns 前後の空白を除いて空なら null、それ以外は入力のまま
 */
function toOptionalValue(value: string): string | null {
    return value.trim() === "" ? null : value;
}

/**
 * フォームの値（検証済み）を、登場人物追加 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 登場人物追加 API のリクエストボディ（未入力の任意項目と、未選択の性別は null）
 */
export function toCreateCharacterRequestBody(values: CreateCharacterFormType): CreateCharacterRequestBodyType {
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
