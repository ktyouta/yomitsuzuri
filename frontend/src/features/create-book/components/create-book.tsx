import { type IconType } from '@/app/api/get-icons';
import { Button, Dialog, ErrorAlert, LoadingOverlay, ScrollToTopButton, Textarea, Textbox } from '@/components';
import { IconSelectDialog } from '@/components/layouts/icon-select-dialog/icon-select-dialog';
import { TagSelectDialog } from '@/components/layouts/tag-select-dialog/tag-select-dialog';
import { closestCenter, DndContext, type DragEndEvent, type SensorDescriptor, type SensorOptions } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { type BaseSyntheticEvent, type KeyboardEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiOutlinePlus } from 'react-icons/hi2';
import { type ViolationType } from '../api/create-book';
import { type CreateBookFormType } from '../types/create-book-request-type';
import { type AuthorFieldType, AuthorRow } from './author-row';
import { PublishedDateField } from './published-date-field';
import { TagSettingButton } from './tag-setting-button';

type SelectOptionType = {
    label: string;
    value: string;
};

type PropsType = {
    errMessage: string;
    violations: ViolationType[];
    register: UseFormRegister<CreateBookFormType>;
    errors: FieldErrors<CreateBookFormType>;
    authors: AuthorFieldType[];
    sensors: SensorDescriptor<SensorOptions>[];
    addAuthor: () => void;
    removeAuthor: (index: number) => void;
    moveAuthorUp: (index: number) => void;
    moveAuthorDown: (index: number) => void;
    handleDragEnd: (event: DragEndEvent) => void;
    dayOptions: SelectOptionType[];
    isLoading: boolean;
    handleConfirm: (e?: BaseSyntheticEvent) => Promise<void>;
    icons: IconType[];
    selectedIconId: number;
    selectedIconEmoji: string | undefined;
    isIconDialogOpen: boolean;
    openIconDialog: () => void;
    closeIconDialog: () => void;
    selectIcon: (iconId: number) => void;
    selectedTags: string[];
    candidateTags: string[];
    isTagDialogOpen: boolean;
    openTagDialog: () => void;
    closeTagDialog: () => void;
    tagInput: string;
    changeTagInput: (value: string) => void;
    keyDownTagInput: (event: KeyboardEvent<HTMLInputElement>) => void;
    addTag: () => void;
    toggleTag: (tagName: string) => void;
    removeTag: (tagName: string) => void;
    tagErrMessage: string;
    isClearDialogOpen: boolean;
    openClearDialog: () => void;
    closeClearDialog: () => void;
    confirmClear: () => void;
};

// 候補にないアイコン ID のときに表示する絵文字（書籍一覧と同じ）
const FALLBACK_ICON_EMOJI = '📖';
// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// ダイアログの中のボタンの大きさ（画面のボタンより小さくする）
const DIALOG_BUTTON_CLASS = "h-10 px-5";

/**
 * 書籍登録画面
 */
export function CreateBook(props: PropsType) {

    const { errors, register } = props;

    // 出版日のエラー（年・月・日のまとまりに出す）
    const publishedDateErrorMessage = errors.publishedDate?.message ?? errors.publishedDate?.root?.message;
    // 著者のエラー（行に紐づかないもの。重複など）
    const authorNamesErrorMessage = errors.authorNames?.message ?? errors.authorNames?.root?.message;

    return (
        <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-10 pt-8 sm:px-6 sm:pt-16 lg:px-8">
            {props.isLoading && <LoadingOverlay />}

            {/* アイコン・見出し */}
            <div className="flex flex-wrap items-center gap-3">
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
                        書籍を登録
                    </h1>
                    <p className="mt-1 text-sm text-ink-sub sm:text-lg">
                        読んでいる本を登録しよう
                    </p>
                </div>
                {/* 768px 未満は、見出しの下の行に右寄せで置く（踏襲元の折り返した位置と同じ） */}
                <div className="flex w-full justify-end md:hidden">
                    <TagSettingButton
                        selectedTagCount={props.selectedTags.length}
                        openTagDialog={props.openTagDialog}
                    />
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

            <div className="flex flex-1 flex-col gap-[1.8rem] sm:mt-6 md:mt-9 md:gap-[2.8rem]">
                {/* タイトル */}
                <div>
                    <div className="flex items-center justify-between gap-3">
                        <label htmlFor="create-book-title" className="block text-lg font-semibold text-ink">
                            タイトル
                            <span className="ml-1 text-danger" aria-hidden="true">*</span>
                        </label>
                        <TagSettingButton
                            selectedTagCount={props.selectedTags.length}
                            openTagDialog={props.openTagDialog}
                            className="hidden md:block md:-my-1"
                        />
                    </div>
                    <Textbox
                        id="create-book-title"
                        className="h-auto w-full rounded-none border-0 border-b border-accent/40 bg-transparent px-1 py-2 text-xl sm:border-b-2 font-bold text-ink focus:border-accent focus:ring-0 sm:text-2xl"
                        placeholder="例: 吾輩は猫である"
                        registration={register('title')}
                        aria-required="true"
                    />
                    {errors.title?.message && (
                        <p className={FIELD_ERROR_CLASS}>{errors.title.message}</p>
                    )}
                </div>

                {/* 著者（PC でも幅を絞る） */}
                <div className="w-full max-w-md">
                    <span className={LABEL_CLASS}>著者</span>
                    {authorNamesErrorMessage && (
                        <p className="mb-2 text-base text-danger">{authorNamesErrorMessage}</p>
                    )}
                    <DndContext sensors={props.sensors} collisionDetection={closestCenter} onDragEnd={props.handleDragEnd}>
                        <SortableContext items={props.authors.map((author) => author.id)} strategy={verticalListSortingStrategy}>
                            <div className="flex flex-col gap-4">
                                {props.authors.map((author, index) => (
                                    <AuthorRow
                                        key={author.id}
                                        author={author}
                                        index={index}
                                        register={register}
                                        errors={errors}
                                        canRemove={props.authors.length > 1}
                                        isFirst={index === 0}
                                        isLast={index === props.authors.length - 1}
                                        removeAuthor={props.removeAuthor}
                                        moveAuthorUp={props.moveAuthorUp}
                                        moveAuthorDown={props.moveAuthorDown}
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    </DndContext>
                    <button
                        type="button"
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-accent/50 px-4 py-2 text-base font-semibold text-accent hover:bg-canvas sm:mt-4 sm:border-2 sm:py-3"
                        onClick={props.addAuthor}
                    >
                        <HiOutlinePlus className="size-4" />
                        著者を追加
                    </button>
                </div>

                {/* 出版日・現在のページ（768px 以上は横に並べる。それ未満は幅が足りないため縦に並べる） */}
                <div className="flex flex-col gap-8 md:flex-row md:gap-14">
                    <div>
                        <span className={LABEL_CLASS}>出版日</span>
                        <PublishedDateField register={register} dayOptions={props.dayOptions} />
                        {publishedDateErrorMessage && (
                            <p className={FIELD_ERROR_CLASS}>{publishedDateErrorMessage}</p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="create-book-current-page" className={LABEL_CLASS}>
                            現在のページ
                        </label>
                        <Textbox
                            id="create-book-current-page"
                            className="h-11 w-28 rounded-lg border sm:border-2 border-accent/30 bg-surface text-base text-ink shadow-sm focus:border-accent focus:ring-0 px-3 sm:h-[52px] sm:w-40"
                            inputMode="numeric"
                            placeholder="例: 120"
                            registration={register('currentPage')}
                        />
                        {errors.currentPage?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.currentPage.message}</p>
                        )}
                    </div>
                </div>

                {/* メモ */}
                <div>
                    <label htmlFor="create-book-memo" className={LABEL_CLASS}>
                        メモ
                    </label>
                    <Textarea
                        id="create-book-memo"
                        className="w-full rounded-lg border sm:border-2 border-accent/30 bg-surface min-h-[120px] text-base text-ink shadow-sm focus:border-accent focus:ring-0 px-3 py-2"
                        placeholder="この本についてのメモ"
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
                        登録
                    </Button>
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
            <TagSelectDialog
                isOpen={props.isTagDialogOpen}
                onClose={props.closeTagDialog}
                selectedTags={props.selectedTags}
                candidateTags={props.candidateTags}
                tagInput={props.tagInput}
                onChangeTagInput={props.changeTagInput}
                onKeyDownTagInput={props.keyDownTagInput}
                onAddTag={props.addTag}
                onToggleTag={props.toggleTag}
                onRemoveTag={props.removeTag}
                errMessage={props.tagErrMessage}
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
