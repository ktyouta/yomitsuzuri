import { type IconType } from '@/app/api/get-icons';
import { Button, ErrorAlert, LoadingOverlay, ScrollToTopButton, Textarea, Textbox } from '@/components';
import { IconSelectDialog } from '@/components/layouts/icon-select-dialog/icon-select-dialog';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { type UpdateWorkErrorType } from '../hooks/use-work-detail-edit';
import { type UpdateWorkFormType } from '../types/update-work-request-type';

type PropsType = {
    title: string;
    error: UpdateWorkErrorType | null;
    register: UseFormRegister<UpdateWorkFormType>;
    errors: FieldErrors<UpdateWorkFormType>;
    isLoading: boolean;
    onCancel: () => void;
    onSave: (e?: BaseSyntheticEvent) => Promise<void>;
    icons: IconType[];
    selectedIconId: number;
    selectedIconEmoji: string | undefined;
    isIconDialogOpen: boolean;
    openIconDialog: () => void;
    closeIconDialog: () => void;
    selectIcon: (iconId: number) => void;
};

// 候補にないアイコン ID のときに表示する絵文字（作品詳細と同じ）
const FALLBACK_ICON_EMOJI = '📖';
// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// 下部のボタンの大きさ
const FOOTER_BUTTON_CLASS = "px-8";

/**
 * 作品詳細の編集モード（作品名・アイコン・メモ）
 */
export function WorkDetailEdit(props: PropsType) {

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
                {/* アイコン・見出し */}
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={props.openIconDialog}
                        className="flex size-14 shrink-0 items-center justify-center rounded-lg border-2 border-accent/50 bg-surface text-3xl leading-none shadow-sm hover:bg-canvas sm:size-16 sm:text-4xl"
                        aria-label="アイコンを選択"
                    >
                        {props.selectedIconEmoji ?? FALLBACK_ICON_EMOJI}
                    </button>
                    <h1 className="min-w-0 break-words text-xl font-bold text-ink sm:text-3xl">
                        {props.title} を編集
                    </h1>
                </div>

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
                    {/* 作品名 */}
                    <div>
                        <label htmlFor="work-detail-title" className="block text-lg font-semibold text-ink">
                            作品名
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <Textbox
                            id="work-detail-title"
                            className="h-auto w-full rounded-none border-0 border-b border-accent/40 bg-transparent px-1 py-2 text-xl font-bold text-ink focus:border-accent focus:ring-0 sm:border-b-2 sm:text-2xl"
                            placeholder="例: 夢十夜"
                            registration={register('title')}
                            aria-required="true"
                        />
                        {errors.title?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.title.message}</p>
                        )}
                    </div>

                    {/* メモ */}
                    <div>
                        <label htmlFor="work-detail-memo" className={LABEL_CLASS}>
                            メモ
                        </label>
                        <Textarea
                            id="work-detail-memo"
                            className="min-h-[120px] w-full rounded-lg border border-accent/30 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:border-2"
                            placeholder="この作品についてのメモ"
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
            <IconSelectDialog
                isOpen={props.isIconDialogOpen}
                onClose={props.closeIconDialog}
                icons={props.icons}
                selectedIconId={props.selectedIconId}
                onSelect={props.selectIcon}
            />
        </div>
    );
}
