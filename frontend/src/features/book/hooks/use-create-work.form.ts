import { DEFAULT_ICON_ID } from "@/constants/icon";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CreateWorkFormSchema, type CreateWorkFormType } from "../types/create-work-request-type";

/**
 * フォームの初期値（クリアで戻す先としても使う）
 * @returns フォームの初期値
 */
export function getCreateWorkDefaultValues(): CreateWorkFormType {
    return {
        title: ``,
        iconId: DEFAULT_ICON_ID,
        memo: ``,
    };
}

/**
 * 作品追加のフォーム
 * @returns フォーム
 */
export function useCreateWorkForm() {
    return useForm<CreateWorkFormType>({
        resolver: zodResolver(CreateWorkFormSchema),
        defaultValues: getCreateWorkDefaultValues(),
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
