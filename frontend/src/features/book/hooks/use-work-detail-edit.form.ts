import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UpdateWorkFormSchema, type UpdateWorkFormType } from "../types/update-work-request-type";

/**
 * 作品編集のフォーム
 * @param defaultValues フォームの初期値（表示している作品の値）
 * @returns フォーム
 */
export function useWorkDetailEditForm(defaultValues: UpdateWorkFormType) {
    return useForm<UpdateWorkFormType>({
        resolver: zodResolver(UpdateWorkFormSchema),
        defaultValues,
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
