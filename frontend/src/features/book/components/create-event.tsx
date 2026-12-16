import { Button, Dialog, ErrorAlert, LoadingOverlay, ScrollToTopButton, Textarea, Textbox } from '@/components';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { type CreateEventErrorType } from '../hooks/use-create-event';
import { type CreateEventFormType } from '../types/create-event-request-type';

type PropsType = {
    workTitle: string;
    error: CreateEventErrorType | null;
    register: UseFormRegister<CreateEventFormType>;
    errors: FieldErrors<CreateEventFormType>;
    isLoading: boolean;
    handleConfirm: (e?: BaseSyntheticEvent) => Promise<void>;
    onBack: () => void;
    isClearDialogOpen: boolean;
    openClearDialog: () => void;
    closeClearDialog: () => void;
    confirmClear: () => void;
};

// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// ダイアログの中のボタンの大きさ（画面のボタンより小さくする）
const DIALOG_BUTTON_CLASS = "h-10 px-5";

/**
 * 出来事の追加画面
 */
export function CreateEvent(props: PropsType) {

    const { errors, register } = props;

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            {/* 出来事一覧に戻る（640px 未満は丸いボタンだけにする） */}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label="出来事一覧に戻る"
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 sm:block" />
                    <span className="hidden text-[13px] sm:inline sm:text-base">
                        出来事一覧に戻る
                    </span>
                </button>
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-10 pt-4 sm:px-6 sm:pt-8 lg:px-8">
                {/* 見出し（見出しの下に、追加先の作品名を出す） */}
                <div className="min-w-0">
                    <h1 className="text-xl font-bold text-ink sm:text-3xl">
                        出来事を追加
                    </h1>
                    <p className="mt-1 break-words text-sm text-ink-sub sm:text-lg">
                        『{props.workTitle}』に出来事を追加
                    </p>
                </div>

                {props.error && (
                    <ErrorAlert className="mt-4 mb-4 sm:mb-0">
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

                <div className="mt-6 flex flex-1 flex-col gap-[1.8rem] md:mt-9 md:gap-[2.8rem]">
                    {/* 発生タイミング */}
                    <div>
                        <label htmlFor="create-event-occurred-timing" className={LABEL_CLASS}>
                            発生タイミング
                        </label>
                        <Textbox
                            id="create-event-occurred-timing"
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
                        <label htmlFor="create-event-content" className={LABEL_CLASS}>
                            内容
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <Textarea
                            id="create-event-content"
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
                        <Button variant="secondary" onClick={props.openClearDialog}>
                            クリア
                        </Button>
                        <Button variant="primary" onClick={props.handleConfirm}>
                            追加
                        </Button>
                    </div>
                </div>
            </div>

            <ScrollToTopButton />
            <Dialog
                isOpen={props.isClearDialogOpen}
                onClose={props.closeClearDialog}
                title="入力内容のクリア"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-ink">現在の入力をクリアしますか？</p>
                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={props.closeClearDialog} className={DIALOG_BUTTON_CLASS}>
                            キャンセル
                        </Button>
                        <Button variant="primary" onClick={props.confirmClear} className={DIALOG_BUTTON_CLASS}>
                            クリア
                        </Button>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}
