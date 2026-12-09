import { type IconType } from '@/app/api/get-icons';
import { Button, Dialog, ErrorAlert, LoadingOverlay, ScrollToTopButton, Textarea, Textbox } from '@/components';
import { IconSelectDialog } from '@/components/layouts/icon-select-dialog/icon-select-dialog';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { type ViolationType } from '../api/create-work';
import { type CreateWorkFormType } from '../types/create-work-request-type';

type PropsType = {
    bookTitle: string;
    errMessage: string;
    violations: ViolationType[];
    register: UseFormRegister<CreateWorkFormType>;
    errors: FieldErrors<CreateWorkFormType>;
    isLoading: boolean;
    handleConfirm: (e?: BaseSyntheticEvent) => Promise<void>;
    onBack: () => void;
    icons: IconType[];
    selectedIconId: number;
    selectedIconEmoji: string | undefined;
    isIconDialogOpen: boolean;
    openIconDialog: () => void;
    closeIconDialog: () => void;
    selectIcon: (iconId: number) => void;
    isClearDialogOpen: boolean;
    openClearDialog: () => void;
    closeClearDialog: () => void;
    confirmClear: () => void;
};

// 候補にないアイコン ID のときに表示する絵文字（書籍詳細と同じ）
const FALLBACK_ICON_EMOJI = '📖';
// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// ダイアログの中のボタンの大きさ（画面のボタンより小さくする）
const DIALOG_BUTTON_CLASS = "h-10 px-5";

/**
 * 作品追加画面
 */
export function CreateWork(props: PropsType) {

    const { errors, register } = props;

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            {/* 書籍に戻る（640px 未満は丸いボタンだけにする） */}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label="書籍に戻る"
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 sm:block" />
                    <span className="hidden text-[13px] sm:inline sm:text-base">
                        書籍に戻る
                    </span>
                </button>
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-10 pt-4 sm:px-6 sm:pt-8 lg:px-8">
                {/* アイコン・見出し（見出しの下に、追加先の書籍名を出す） */}
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={props.openIconDialog}
                        className="flex size-14 shrink-0 items-center justify-center rounded-lg border-2 border-accent/50 bg-surface text-3xl leading-none shadow-sm hover:bg-canvas sm:size-16 sm:text-4xl"
                        aria-label="アイコンを選択"
                    >
                        {props.selectedIconEmoji ?? FALLBACK_ICON_EMOJI}
                    </button>
                    <div className="min-w-0 flex-1">
                        <h1 className="text-xl font-bold text-ink sm:text-3xl">
                            作品を追加
                        </h1>
                        <p className="mt-1 break-words text-sm text-ink-sub sm:text-lg">
                            『{props.bookTitle}』に収録作品を追加
                        </p>
                    </div>
                </div>

                {(props.errMessage || props.violations.length > 0) && (
                    <ErrorAlert className="mt-4 mb-4 sm:mb-0">
                        {props.errMessage && <p>{props.errMessage}</p>}
                        {props.violations.length > 0 && (
                            <ul className="mt-2 list-disc pl-5">
                                {props.violations.map((violation) => (
                                    <li key={`${violation.field}-${violation.message}`}>
                                        {violation.message}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </ErrorAlert>
                )}

                <div className="mt-6 flex flex-1 flex-col gap-[1.8rem] md:mt-9 md:gap-[2.8rem]">
                    {/* 作品名 */}
                    <div>
                        <label htmlFor="create-work-title" className="block text-lg font-semibold text-ink">
                            作品名
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <Textbox
                            id="create-work-title"
                            className="h-auto w-full rounded-none border-0 border-b border-accent/40 bg-transparent px-1 py-2 text-xl sm:border-b-2 font-bold text-ink focus:border-accent focus:ring-0 sm:text-2xl"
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
                        <label htmlFor="create-work-memo" className={LABEL_CLASS}>
                            メモ
                        </label>
                        <Textarea
                            id="create-work-memo"
                            className="w-full rounded-lg border sm:border-2 border-accent/30 bg-surface min-h-[120px] text-base text-ink shadow-sm focus:border-accent focus:ring-0 px-3 py-2"
                            placeholder="この作品についてのメモ"
                            registration={register('memo')}
                        />
                        {errors.memo?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.memo.message}</p>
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
            <IconSelectDialog
                isOpen={props.isIconDialogOpen}
                onClose={props.closeIconDialog}
                icons={props.icons}
                selectedIconId={props.selectedIconId}
                onSelect={props.selectIcon}
            />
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
