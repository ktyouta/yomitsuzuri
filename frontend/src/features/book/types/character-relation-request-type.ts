import { z } from "zod";
import { type CreateCharacterRelationRequestBodyType } from "../api/create-character-relation";
import { CHARACTER_RELATION_NAME_MAX_LENGTH } from "../constants/character-relation-field-limit";

// 人物・相手の「未選択」の値（選択欄の値は文字列のため、空文字で未選択を表す）
export const CHARACTER_UNSELECTED = "";

// 関係名は、バックエンドと同じく前後の空白を除いた長さで判定する
export const CharacterRelationFormSchema = z.object({
    characterId: z.string()
        .refine((characterId) => characterId !== CHARACTER_UNSELECTED, "人物を選択してください"),
    targetCharacterId: z.string()
        .refine((targetCharacterId) => targetCharacterId !== CHARACTER_UNSELECTED, "相手を選択してください"),
    relationName: z.string()
        .refine((relationName) => relationName.trim() !== "", "関係を入力してください")
        .refine((relationName) => relationName.trim().length <= CHARACTER_RELATION_NAME_MAX_LENGTH, `関係は${CHARACTER_RELATION_NAME_MAX_LENGTH}文字以内で入力してください`),
}).refine(
    (values) => values.characterId === CHARACTER_UNSELECTED || values.characterId !== values.targetCharacterId,
    { message: "人物と相手には、別の人物を選択してください", path: ["targetCharacterId"] },
);

export type CharacterRelationFormType = z.infer<typeof CharacterRelationFormSchema>;

/**
 * フォームの値（検証済み）を、登場人物関係の追加・更新 API に送る値にする
 * @param values 検証済みのフォームの値
 * @returns 登場人物関係の追加・更新 API のリクエストボディ（追加と更新で同じ形）
 */
export function toCharacterRelationRequestBody(values: CharacterRelationFormType): CreateCharacterRelationRequestBodyType {
    return {
        characterId: values.characterId,
        targetCharacterId: values.targetCharacterId,
        relationName: values.relationName,
    };
}
