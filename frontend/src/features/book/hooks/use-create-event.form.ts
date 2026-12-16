import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CreateEventFormSchema, type CreateEventFormType } from "../types/create-event-request-type";

/**
 * フォームの初期値（クリアで戻す先としても使う）
 * @returns フォームの初期値
 */
export function getCreateEventDefaultValues(): CreateEventFormType {
    return {
        occurredTiming: ``,
        content: ``,
    };
}

/**
 * 出来事追加のフォーム
 * @returns フォーム
 */
export function useCreateEventForm() {
    return useForm<CreateEventFormType>({
        resolver: zodResolver(CreateEventFormSchema),
        defaultValues: getCreateEventDefaultValues(),
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
