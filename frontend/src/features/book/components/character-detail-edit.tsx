import { Button, ErrorAlert, LoadingOverlay, ScrollToTopButton, Select, Textarea, Textbox } from '@/components';
import { IconSelectDialog } from '@/components/layouts/icon-select-dialog/icon-select-dialog';
import { cn } from '@/utils/cn';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { type CharacterIconType } from '../api/get-character-icons';
import { type UpdateCharacterErrorType } from '../hooks/use-character-detail-edit';
import { type UpdateCharacterFormType } from '../types/update-character-request-type';

type SelectOptionType = {
    label: string;
    value: string;
};

type PropsType = {
    name: string;
    error: UpdateCharacterErrorType | null;
    register: UseFormRegister<UpdateCharacterFormType>;
    errors: FieldErrors<UpdateCharacterFormType>;
    genderOptions: SelectOptionType[];
    isLoading: boolean;
    onCancel: () => void;
    onSave: (e?: BaseSyntheticEvent) => Promise<void>;
    icons: CharacterIconType[];
    selectedIconId: number;
    selectedIconEmoji: string;
    isIconDialogOpen: boolean;
    openIconDialog: () => void;
    closeIconDialog: () => void;
    selectIcon: (iconId: number) => void;
};

// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// 1行の入力欄（人物の追加と同じ）
const TEXTBOX_CLASS = "h-11 w-full rounded-lg border border-accent/30 bg-surface px-3 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:border-2";
// 複数行の入力欄（人物の追加と同じ）
const TEXTAREA_CLASS = "min-h-[120px] w-full rounded-lg border border-accent/30 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:border-2";
// 下部のボタンの大きさ（作品の編集と同じ）
const FOOTER_BUTTON_CLASS = "px-8";

/**
 * 人物詳細の編集モード（名前・アイコン・年齢・性別・職業・特徴・メモ）
 */
export function CharacterDetailEdit(props: PropsType) {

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
                        {props.selectedIconEmoji}
                    </button>
                    <h1 className="min-w-0 break-words text-xl font-bold text-ink sm:text-3xl">
                        {props.name} を編集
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
                    {/* 名前 */}
                    <div>
                        <label htmlFor="character-detail-name" className="block text-lg font-semibold text-ink">
                            名前
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <Textbox
                            id="character-detail-name"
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
                            <label htmlFor="character-detail-age" className={LABEL_CLASS}>
                                年齢
                            </label>
                            <Textbox
                                id="character-detail-age"
                                className={cn(TEXTBOX_CLASS, "w-40 sm:w-48")}
                                placeholder="例: 30代"
                                registration={register('age')}
                            />
                            {errors.age?.message && (
                                <p className={FIELD_ERROR_CLASS}>{errors.age.message}</p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="character-detail-gender" className={LABEL_CLASS}>
                                性別
                            </label>
                            <Select
                                id="character-detail-gender"
                                className="h-11 w-40 rounded-lg border border-accent/40 bg-surface px-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:w-48 sm:border-2 sm:px-3"
                                options={props.genderOptions}
                                registration={register('genderId')}
                            />
                        </div>
                    </div>

                    {/* 職業 */}
                    <div>
                        <label htmlFor="character-detail-occupation" className={LABEL_CLASS}>
                            職業
                        </label>
                        <Textbox
                            id="character-detail-occupation"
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
                        <label htmlFor="character-detail-characteristic" className={LABEL_CLASS}>
                            特徴
                        </label>
                        <Textarea
                            id="character-detail-characteristic"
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
                        <label htmlFor="character-detail-memo" className={LABEL_CLASS}>
                            メモ
                        </label>
                        <Textarea
                            id="character-detail-memo"
                            className={TEXTAREA_CLASS}
                            placeholder="この人物についてのメモ"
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
