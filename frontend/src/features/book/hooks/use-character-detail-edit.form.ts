import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UpdateCharacterFormSchema, type UpdateCharacterFormType } from "../types/update-character-request-type";

/**
 * 登場人物編集のフォーム
 * @param defaultValues フォームの初期値（表示している登場人物の値）
 * @returns フォーム
 */
export function useCharacterDetailEditForm(defaultValues: UpdateCharacterFormType) {
    return useForm<UpdateCharacterFormType>({
        resolver: zodResolver(UpdateCharacterFormSchema),
        defaultValues,
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
