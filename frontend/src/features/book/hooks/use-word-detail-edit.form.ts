import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UpdateWordFormSchema, type UpdateWordFormType } from "../types/update-word-request-type";

/**
 * 気になるワード編集のフォーム
 * @param defaultValues フォームの初期値（表示している気になるワードの値）
 * @returns フォーム
 */
export function useWordDetailEditForm(defaultValues: UpdateWordFormType) {
    return useForm<UpdateWordFormType>({
        resolver: zodResolver(UpdateWordFormSchema),
        defaultValues,
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
