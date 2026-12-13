import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CharacterRelationFormSchema, type CharacterRelationFormType } from "../types/character-relation-request-type";

/**
 * 登場人物関係の追加・編集のフォーム
 * @param defaultValues フォームの初期値（追加は選んだ状態にする人物、編集は今の値）
 * @returns フォーム
 */
export function useCharacterRelationDialogForm(defaultValues: CharacterRelationFormType) {
    return useForm<CharacterRelationFormType>({
        resolver: zodResolver(CharacterRelationFormSchema),
        defaultValues,
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
