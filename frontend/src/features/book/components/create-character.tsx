import { Button, Dialog, ErrorAlert, LoadingOverlay, ScrollToTopButton, Select, Textarea, Textbox } from '@/components';
import { IconSelectDialog } from '@/components/layouts/icon-select-dialog/icon-select-dialog';
import { cn } from '@/utils/cn';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { type CharacterIconType } from '../api/get-character-icons';
import { type CreateCharacterErrorType } from '../hooks/use-create-character';
import { type CreateCharacterFormType } from '../types/create-character-request-type';

type SelectOptionType = {
    label: string;
    value: string;
};

type PropsType = {
    workTitle: string;
    error: CreateCharacterErrorType | null;
    register: UseFormRegister<CreateCharacterFormType>;
    errors: FieldErrors<CreateCharacterFormType>;
    genderOptions: SelectOptionType[];
    isLoading: boolean;
    handleConfirm: (e?: BaseSyntheticEvent) => Promise<void>;
    onBack: () => void;
    icons: CharacterIconType[];
    selectedIconId: number;
    selectedIconEmoji: string;
    isIconDialogOpen: boolean;
    openIconDialog: () => void;
    closeIconDialog: () => void;
    selectIcon: (iconId: number) => void;
    isClearDialogOpen: boolean;
    openClearDialog: () => void;
    closeClearDialog: () => void;
    confirmClear: () => void;
};

// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// 1行の入力欄
const TEXTBOX_CLASS = "h-11 w-full rounded-lg border border-accent/30 bg-surface px-3 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:border-2";
// 複数行の入力欄
const TEXTAREA_CLASS = "min-h-[120px] w-full rounded-lg border border-accent/30 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:border-2";
// ダイアログの中のボタンの大きさ（画面のボタンより小さくする）
const DIALOG_BUTTON_CLASS = "h-10 px-5";

/**
 * 登場人物の追加画面
 */
export function CreateCharacter(props: PropsType) {

    const { errors, register } = props;

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            {/* 人物一覧に戻る（640px 未満は丸いボタンだけにする） */}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label="人物一覧に戻る"
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 sm:block" />
                    <span className="hidden text-[13px] sm:inline sm:text-base">
                        人物一覧に戻る
                    </span>
                </button>
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-10 pt-4 sm:px-6 sm:pt-8 lg:px-8">
                {/* アイコン・見出し（見出しの下に、追加先の作品名を出す） */}
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={props.openIconDialog}
                        className="flex size-14 shrink-0 items-center justify-center rounded-lg border-2 border-accent/50 bg-surface text-3xl leading-none shadow-sm hover:bg-canvas sm:size-16 sm:text-4xl"
                        aria-label="アイコンを選択"
                    >
                        {props.selectedIconEmoji}
                    </button>
                    <div className="min-w-0 flex-1">
                        <h1 className="text-xl font-bold text-ink sm:text-3xl">
                            人物を追加
                        </h1>
                        <p className="mt-1 break-words text-sm text-ink-sub sm:text-lg">
                            『{props.workTitle}』に登場人物を追加
                        </p>
                    </div>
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
                    {/* 名前 */}
                    <div>
                        <label htmlFor="create-character-name" className="block text-lg font-semibold text-ink">
                            名前
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <Textbox
                            id="create-character-name"
                            className="h-auto w-full rounded-none border-0 border-b border-accent/40 bg-transparent px-1 py-2 text-xl font-bold text-ink focus:border-accent focus:ring-0 sm:border-b-2 sm:text-2xl"
                            placeholder="例: 山田 太郎"
                            registration={register('name')}
                            aria-required="true"
                        />
                        {errors.name?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.name.message}</p>
                        )}
                    </div>

                    {/* 年齢・性別（768px 以上は横に並べる。それ未満は幅が足りないため縦に並べる） */}
                    <div className="flex flex-col gap-[1.8rem] md:flex-row md:gap-14">
                        <div>
                            <label htmlFor="create-character-age" className={LABEL_CLASS}>
                                年齢
                            </label>
                            <Textbox
                                id="create-character-age"
                                className={cn(TEXTBOX_CLASS, "w-40 sm:w-48")}
                                placeholder="例: 30代"
                                registration={register('age')}
                            />
                            {errors.age?.message && (
                                <p className={FIELD_ERROR_CLASS}>{errors.age.message}</p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="create-character-gender" className={LABEL_CLASS}>
                                性別
                            </label>
                            <Select
                                id="create-character-gender"
                                className="h-11 w-40 rounded-lg border border-accent/40 bg-surface px-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:w-48 sm:border-2 sm:px-3"
                                options={props.genderOptions}
                                registration={register('genderId')}
                            />
                        </div>
                    </div>

                    {/* 職業 */}
                    <div>
                        <label htmlFor="create-character-occupation" className={LABEL_CLASS}>
                            職業
                        </label>
                        <Textbox
                            id="create-character-occupation"
                            className={cn(TEXTBOX_CLASS, "max-w-md")}
                            placeholder="例: 探偵"
                            registration={register('occupation')}
                        />
                        {errors.occupation?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.occupation.message}</p>
                        )}
                    </div>

                    {/* 特徴 */}
                    <div>
                        <label htmlFor="create-character-characteristic" className={LABEL_CLASS}>
                            特徴
                        </label>
                        <Textarea
                            id="create-character-characteristic"
                            className={TEXTAREA_CLASS}
                            placeholder="例: 左利き、甘いものが苦手"
                            registration={register('characteristic')}
                        />
                        {errors.characteristic?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.characteristic.message}</p>
                        )}
                    </div>

                    {/* メモ */}
                    <div>
                        <label htmlFor="create-character-memo" className={LABEL_CLASS}>
                            メモ
                        </label>
                        <Textarea
                            id="create-character-memo"
                            className={TEXTAREA_CLASS}
                            placeholder="この人物についてのメモ"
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
