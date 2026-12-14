import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CreateWordFormSchema, type CreateWordFormType } from "../types/create-word-request-type";

/**
 * フォームの初期値（クリアで戻す先としても使う）
 * @returns フォームの初期値
 */
export function getCreateWordDefaultValues(): CreateWordFormType {
    return {
        text: ``,
        page: ``,
        memo: ``,
    };
}

/**
 * 気になるワード追加のフォーム
 * @returns フォーム
 */
export function useCreateWordForm() {
    return useForm<CreateWordFormType>({
        resolver: zodResolver(CreateWordFormSchema),
        defaultValues: getCreateWordDefaultValues(),
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
}
