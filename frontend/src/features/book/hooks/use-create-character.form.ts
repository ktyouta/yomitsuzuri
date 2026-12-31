import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { DEFAULT_CHARACTER_ICON_ID } from "../constants/character-icon";
import { CreateCharacterFormSchema, type CreateCharacterFormType, GENDER_UNSELECTED } from "../types/create-character-request-type";

/**
 * フォームの初期値（クリアで戻す先としても使う）
 * @returns フォームの初期値
 */
export function getCreateCharacterDefaultValues(): CreateCharacterFormType {
    return {
        name: ``,
        iconId: DEFAULT_CHARACTER_ICON_ID,
        age: ``,
        genderId: GENDER_UNSELECTED,
        occupation: ``,
        characteristic: ``,
        memo: ``,
    };
}

/**
 * 登場人物追加のフォーム
 * @returns フォーム
 */
export function useCreateCharacterForm() {
    return useForm<CreateCharacterFormType>({
        resolver: zodResolver(CreateCharacterFormSchema),
        defaultValues: getCreateCharacterDefaultValues(),
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
