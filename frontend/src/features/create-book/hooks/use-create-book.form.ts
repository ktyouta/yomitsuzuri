import { DEFAULT_ICON_ID } from "@/constants/icon";
import { getDayList } from "@/utils/date-select-options";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { CreateBookFormSchema, type CreateBookFormType } from "../types/create-book-request-type";

/**
 * フォームの初期値（クリアで戻す先としても使う）
 * @returns フォームの初期値
 */
export function getCreateBookDefaultValues(): CreateBookFormType {
    return {
        title: ``,
        iconId: DEFAULT_ICON_ID,
        authorNames: [{ name: `` }],
        publishedDate: { year: ``, month: ``, day: `` },
        currentPage: ``,
        memo: ``,
        tags: [],
    };
}

/**
 * 書籍登録のフォーム（著者の行と、出版日の日の選択肢を含む）
 * @returns フォーム・著者の行の操作・出版日の日の選択肢
 */
export function useCreateBookForm() {

    const form = useForm<CreateBookFormType>({
        resolver: zodResolver(CreateBookFormSchema),
        defaultValues: getCreateBookDefaultValues(),
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
    const { control, setValue } = form;

    // 著者の行
    const authorFieldArray = useFieldArray({
        control,
        name: "authorNames",
    });

    // 選択中の出版日の年・月・日
    const [year, month, day] = useWatch({ control, name: [`publishedDate.year`, `publishedDate.month`, `publishedDate.day`] });

    // 出版日の日の選択肢（選んだ年・月にある日だけ）
    const dayOptions = useMemo(() => getDayList(year, month), [year, month]);

    // 年・月の変更で選択中の日がその月にない日になった場合、未選択に戻す（画面の表示と送信する値のずれを防ぐ）
    useEffect(() => {
        if (day && !dayOptions.some((option) => option.value === day)) {
            setValue(`publishedDate.day`, ``);
        }
    }, [dayOptions, day, setValue]);

    return {
        ...form,
        authorFieldArray,
        dayOptions,
    };
}
