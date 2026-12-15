import { Button, ErrorAlert, LoadingOverlay, ScrollToTopButton, Textarea, Textbox } from '@/components';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { type UpdateWordErrorType } from '../hooks/use-word-detail-edit';
import { type UpdateWordFormType } from '../types/update-word-request-type';

type PropsType = {
    text: string;
    error: UpdateWordErrorType | null;
    register: UseFormRegister<UpdateWordFormType>;
    errors: FieldErrors<UpdateWordFormType>;
    isLoading: boolean;
    onCancel: () => void;
    onSave: (e?: BaseSyntheticEvent) => Promise<void>;
};

// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// 下部のボタンの大きさ（人物の編集と同じ）
const FOOTER_BUTTON_CLASS = "px-8";

/**
 * ワード詳細の編集モード（ワード・ページ・メモ。入力欄はワードの追加と同じ）
 */
export function WordDetailEdit(props: PropsType) {

    const { errors, register } = props;

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            {/* キャンセル（640px 未満は丸いボタンだけにする） */}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onCancel}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label="キャンセル"
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 sm:block" />
                    <span className="hidden text-[13px] sm:inline sm:text-base">
                        キャンセル
                    </span>
                </button>
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-10 pt-4 sm:px-6 lg:px-8">
                {/* 見出し */}
                <h1 className="min-w-0 break-words text-xl font-bold text-ink sm:text-3xl">
                    {props.text} を編集
                </h1>

                {props.error && (
                    <ErrorAlert className="mt-4">
                        <p>{props.error.message}</p>
                        {props.error.violations.length > 0 && (
                            <ul className="mt-2 list-disc pl-5">
                                {props.error.violations.map((violation) => (
                                    <li key={`${violation.field}-${violation.message}`}>
                                        {violation.message}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </ErrorAlert>
                )}

                <div className="mt-7 flex flex-1 flex-col gap-[1.8rem] sm:mt-10 md:gap-[2.8rem]">
                    {/* ワード */}
                    <div>
                        <label htmlFor="word-detail-text" className="block text-lg font-semibold text-ink">
                            ワード
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <Textbox
                            id="word-detail-text"
                            className="h-auto w-full rounded-none border-0 border-b border-accent/40 bg-transparent px-1 py-2 text-xl font-bold text-ink focus:border-accent focus:ring-0 sm:border-b-2 sm:text-2xl"
                            placeholder="例: 赤い封筒"
                            registration={register('text')}
                            aria-required="true"
                        />
                        {errors.text?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.text.message}</p>
                        )}
                    </div>

                    {/* ページ */}
                    <div>
                        <label htmlFor="word-detail-page" className={LABEL_CLASS}>
                            ページ
                        </label>
                        <Textbox
                            id="word-detail-page"
                            className="h-11 w-28 rounded-lg border border-accent/30 bg-surface px-3 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:w-40 sm:border-2"
                            inputMode="numeric"
                            placeholder="例: 42"
                            registration={register('page')}
                        />
                        {errors.page?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.page.message}</p>
                        )}
                    </div>

                    {/* メモ */}
                    <div>
                        <label htmlFor="word-detail-memo" className={LABEL_CLASS}>
                            メモ
                        </label>
                        <Textarea
                            id="word-detail-memo"
                            className="min-h-[120px] w-full rounded-lg border border-accent/30 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:border-2"
                            placeholder="このワードについてのメモ"
                            registration={register('memo')}
                        />
                        {errors.memo?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.memo.message}</p>
                        )}
                    </div>

                    <div className="mt-2 flex justify-end gap-3">
                        <Button variant="secondary" onClick={props.onCancel} className={FOOTER_BUTTON_CLASS}>
                            キャンセル
                        </Button>
                        <Button variant="primary" onClick={props.onSave} className={FOOTER_BUTTON_CLASS}>
                            保存
                        </Button>
                    </div>
                </div>
            </div>

            <ScrollToTopButton />
        </div>
    );
}
