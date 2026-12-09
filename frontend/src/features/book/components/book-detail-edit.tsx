import { type IconType } from '@/app/api/get-icons';
import { Button, ErrorAlert, LoadingOverlay, ScrollToTopButton, Select, Textarea, Textbox } from '@/components';
import { IconSelectDialog } from '@/components/layouts/icon-select-dialog/icon-select-dialog';
import { TagSelectDialog } from '@/components/layouts/tag-select-dialog/tag-select-dialog';
import { closestCenter, DndContext, type DragEndEvent, type SensorDescriptor, type SensorOptions } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { type BaseSyntheticEvent, type KeyboardEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiArrowLeft, HiOutlineChevronLeft, HiOutlinePlus, HiOutlineTag } from 'react-icons/hi2';
import { type UpdateBookErrorType } from '../hooks/use-book-detail-edit';
import { type UpdateBookFormType } from '../types/update-book-request-type';
import { type AuthorFieldType, AuthorRow } from './author-row';
import { PublishedDateField } from './published-date-field';
import { type WorkFieldType, WorkRow } from './work-row';

type SelectOptionType = {
    label: string;
    value: string;
};

type DeletedWorkType = {
    id: string;
    title: string;
    icon: string;
};

type PropsType = {
    title: string;
    error: UpdateBookErrorType | null;
    register: UseFormRegister<UpdateBookFormType>;
    errors: FieldErrors<UpdateBookFormType>;
    authors: AuthorFieldType[];
    works: WorkFieldType[];
    deletedWorks: DeletedWorkType[];
    sensors: SensorDescriptor<SensorOptions>[];
    addAuthor: () => void;
    removeAuthor: (index: number) => void;
    moveAuthorUp: (index: number) => void;
    moveAuthorDown: (index: number) => void;
    handleAuthorDragEnd: (event: DragEndEvent) => void;
    moveWorkUp: (index: number) => void;
    moveWorkDown: (index: number) => void;
    handleWorkDragEnd: (event: DragEndEvent) => void;
    dayOptions: SelectOptionType[];
    readingStatusOptions: SelectOptionType[];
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
};

// 候補にないアイコン ID のときに表示する絵文字（書籍一覧と同じ）
const FALLBACK_ICON_EMOJI = '📖';
// 項目名
const LABEL_CLASS = "mb-3 block text-lg font-semibold text-ink";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "mt-2 text-base text-danger";
// 下部のボタンの大きさ
const FOOTER_BUTTON_CLASS = "px-8";

/**
 * 書籍詳細の編集モード
 */
export function BookDetailEdit(props: PropsType) {

    const { errors, register } = props;

    // 出版日のエラー（年・月・日のまとまりに出す）
    const publishedDateErrorMessage = errors.publishedDate?.message ?? errors.publishedDate?.root?.message;
    // 著者のエラー（行に紐づかないもの。重複など）
    const authorNamesErrorMessage = errors.authorNames?.message ?? errors.authorNames?.root?.message;

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onCancel}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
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
                    {/* タイトル */}
                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <label htmlFor="book-detail-title" className="block text-lg font-semibold text-ink">
                                タイトル
                                <span className="ml-1 text-danger" aria-hidden="true">*</span>
                            </label>
                            <button
                                type="button"
                                onClick={props.openTagDialog}
                                className="relative -my-1.5 shrink-0 rounded-full bg-tint p-[9px] text-accent hover:brightness-95 sm:-my-2.5 sm:p-[11px] md:-my-1"
                                aria-label="タグを設定"
                            >
                                <HiOutlineTag className="size-[22px] sm:size-[26px]" />
                                {props.selectedTags.length > 0 && (
                                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-surface px-1 text-xs font-bold text-white">
                                        {props.selectedTags.length}
                                    </span>
                                )}
                            </button>
                        </div>
                        <Textbox
                            id="book-detail-title"
                            className="h-auto w-full rounded-none border-0 border-b border-accent/40 bg-transparent px-1 py-2 text-xl font-bold text-ink focus:border-accent focus:ring-0 sm:border-b-2 sm:text-2xl"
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
                        <DndContext sensors={props.sensors} collisionDetection={closestCenter} onDragEnd={props.handleAuthorDragEnd}>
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
                            <label htmlFor="book-detail-current-page" className={LABEL_CLASS}>
                                現在のページ
                            </label>
                            <Textbox
                                id="book-detail-current-page"
                                className="h-11 w-28 rounded-lg border border-accent/30 bg-surface px-3 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:w-40 sm:border-2"
                                inputMode="numeric"
                                placeholder="例: 120"
                                registration={register('currentPage')}
                            />
                            {errors.currentPage?.message && (
                                <p className={FIELD_ERROR_CLASS}>{errors.currentPage.message}</p>
                            )}
                        </div>
                    </div>

                    {/* 読書状況 */}
                    <div>
                        <label htmlFor="book-detail-reading-status" className={LABEL_CLASS}>
                            読書状況
                        </label>
                        <Select
                            id="book-detail-reading-status"
                            className="h-11 w-40 rounded-lg border border-accent/40 bg-surface px-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:h-[52px] sm:w-48 sm:border-2 sm:px-3"
                            options={props.readingStatusOptions}
                            registration={register('readingStatus')}
                        />
                    </div>

                    {/* メモ */}
                    <div>
                        <label htmlFor="book-detail-memo" className={LABEL_CLASS}>
                            メモ
                        </label>
                        <Textarea
                            id="book-detail-memo"
                            className="min-h-[120px] w-full rounded-lg border border-accent/30 bg-surface px-3 py-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0 sm:border-2"
                            placeholder="この本についてのメモ"
                            registration={register('memo')}
                        />
                        {errors.memo?.message && (
                            <p className={FIELD_ERROR_CLASS}>{errors.memo.message}</p>
                        )}
                    </div>

                    {/* 収録作品の並び替え（削除済みの作品は並び替えの対象外のため、末尾に薄く表示するだけ） */}
                    <div>
                        <span className={LABEL_CLASS}>収録作品の並び順</span>
                        <DndContext sensors={props.sensors} collisionDetection={closestCenter} onDragEnd={props.handleWorkDragEnd}>
                            <SortableContext items={props.works.map((work) => work.id)} strategy={verticalListSortingStrategy}>
                                <div className="flex flex-col gap-4">
                                    {props.works.map((work, index) => (
                                        <WorkRow
                                            key={work.id}
                                            work={work}
                                            index={index}
                                            defaultIcon={FALLBACK_ICON_EMOJI}
                                            isFirst={index === 0}
                                            isLast={index === props.works.length - 1}
                                            moveWorkUp={props.moveWorkUp}
                                            moveWorkDown={props.moveWorkDown}
                                        />
                                    ))}
                                </div>
                            </SortableContext>
                        </DndContext>
                        {props.deletedWorks.length > 0 && (
                            <ul className="mt-4 flex flex-col gap-4 opacity-50">
                                {props.deletedWorks.map((work) => (
                                    <li
                                        key={work.id}
                                        className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-3 sm:gap-3 sm:border-2 sm:py-4"
                                    >
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tint text-xl leading-none sm:size-12 sm:text-2xl" aria-hidden="true">
                                            {work.icon}
                                        </span>
                                        <span className="min-w-0 flex-1 break-words px-1 text-base text-ink sm:text-[17px]">
                                            {work.title}
                                        </span>
                                        <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                                            削除済み
                                        </span>
                                    </li>
                                ))}
                            </ul>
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
        </div>
    );
}
