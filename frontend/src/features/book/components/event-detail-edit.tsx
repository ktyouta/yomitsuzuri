import { Button, ErrorAlert, LoadingOverlay, ScrollToTopButton, Textarea, Textbox } from '@/components';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { type UpdateEventErrorType } from '../hooks/use-event-detail-edit';
import { type UpdateEventFormType } from '../types/update-event-request-type';

type PropsType = {
    error: UpdateEventErrorType | null;
    register: UseFormRegister<UpdateEventFormType>;
    errors: FieldErrors<UpdateEventFormType>;
    isLoading: boolean;
    onCancel: () => void;
    onSave: (e?: BaseSyntheticEvent) => Promise<void>;
};

// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// 下部のボタンの大きさ（ワードの編集と同じ）
const FOOTER_BUTTON_CLASS = "px-8";

/**
 * 出来事詳細の編集モード（発生タイミング・内容。入力欄は出来事の追加と同じ）
 */
export function EventDetailEdit(props: PropsType) {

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
                {/* 見出し（出来事には名前に当たる項目がないため、固定にする） */}
                <h1 className="min-w-0 break-words text-xl font-bold text-ink sm:text-3xl">
                    出来事を編集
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
                    {/* 発生タイミング */}
                    <div>
                        <label htmlFor="event-detail-occurred-timing" className={LABEL_CLASS}>
                            発生タイミング
                        </label>
                        <Textbox
                            id="event-detail-occurred-timing"
                            className="h-11 w-full rounded-lg border border-accent/30 bg-surface px-3 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:border-2"
                            placeholder="例: 1日目 夜"
                            registration={register('occurredTiming')}
                        />
                        {errors.occurredTiming?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.occurredTiming.message}</p>
                        )}
                    </div>

                    {/* 内容（出来事の本体のため、複数行で書けるようにする） */}
                    <div>
                        <label htmlFor="event-detail-content" className={LABEL_CLASS}>
                            内容
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <Textarea
                            id="event-detail-content"
                            className="min-h-[160px] w-full rounded-lg border border-accent/30 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:border-2"
                            placeholder="例: 屋敷に招待状が届く"
                            registration={register('content')}
                            aria-required="true"
                        />
                        {errors.content?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.content.message}</p>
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
