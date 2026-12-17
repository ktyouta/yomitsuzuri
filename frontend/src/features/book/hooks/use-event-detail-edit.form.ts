import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UpdateEventFormSchema, type UpdateEventFormType } from "../types/update-event-request-type";

/**
 * 出来事編集のフォーム
 * @param defaultValues フォームの初期値（表示している出来事の値）
 * @returns フォーム
 */
export function useEventDetailEditForm(defaultValues: UpdateEventFormType) {
    return useForm<UpdateEventFormType>({
        resolver: zodResolver(UpdateEventFormSchema),
        defaultValues,
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
