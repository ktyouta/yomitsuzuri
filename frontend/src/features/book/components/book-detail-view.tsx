import { Button, Dialog, ErrorAlert, LoadingOverlay, ScrollToTopButton } from '@/components';
import { MemoViewDialog } from '@/components/layouts/memo-view-dialog/memo-view-dialog';
import { TagViewDialog } from '@/components/layouts/tag-view-dialog/tag-view-dialog';
import { cn } from '@/utils/cn';
import { type ReactNode } from 'react';
import { type IconType } from 'react-icons';
import { HiArrowLeft, HiOutlineBookOpen, HiOutlineBookmark, HiOutlineChevronLeft, HiOutlineDocumentText, HiOutlinePlus, HiOutlineTag, HiOutlineTrash, HiOutlineUser } from 'react-icons/hi2';
import { IoCalendarOutline } from 'react-icons/io5';
import { EMPTY_VALUE } from '../constants/empty-value';
import { type WorkViewType } from '../hooks/use-book-detail-view';
import { WorkCard } from './work-card';

type PropsType = {
    title: string;
    icon: string;
    authors: string[];
    publishedDate: string;
    readingStatusLabel: string | null;
    isReading: boolean;
    currentPage: string;
    updatedAt: string;
    works: WorkViewType[];
    memo: string;
    tags: string[];
    errMessage: string;
    isLoading: boolean;
    onStartEdit: () => void;
    onBack: () => void;
    onSelectWork: (workId: string) => void;
    onAddWork: () => void;
    isDeleteDialogOpen: boolean;
    onClickDelete: () => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    isMemoDialogOpen: boolean;
    onClickMemo: () => void;
    onCloseMemo: () => void;
    isTagDialogOpen: boolean;
    onClickTag: () => void;
    onCloseTag: () => void;
};

// 丸いアイコンボタンの大きさ（640px 未満は小さくする）
const ROUND_BUTTON_CLASS = "shrink-0 rounded-full p-[9px] hover:brightness-95 sm:p-[11px]";
// 丸いアイコンボタンの中のアイコンの大きさ
const ROUND_ICON_CLASS = "size-[22px] sm:size-[26px]";
// 編集ボタンの大きさ
const EDIT_BUTTON_CLASS = "h-10 px-6 sm:h-12 sm:px-8";
// ダイアログの中のボタンの大きさ（画面のボタンより小さくする）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";
// 書籍の情報の値の文字（項目名より大きくして、値を主役にする）
const BOOK_INFO_VALUE_CLASS = "break-words text-[17px] text-ink sm:text-xl";

/**
 * 書籍詳細の閲覧モード
 */
export function BookDetailView(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            {/* 一覧に戻る（768px 未満は、編集ボタンも同じ行の右に置く） */}
            <div className="flex w-full items-center justify-between px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 sm:block" />
                    <span className="hidden text-[13px] sm:inline sm:text-base">
                        一覧に戻る
                    </span>
                </button>
                <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "md:hidden")}>
                    編集
                </Button>
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-8 pt-3 sm:px-6 sm:pt-4 lg:px-8">
                {props.errMessage && (
                    <ErrorAlert className="mb-4">
                        <p>{props.errMessage}</p>
                    </ErrorAlert>
                )}

                {/* アイコン・タイトル・更新日・操作（640px 未満は、更新日と操作をタイトルの下の行に並べる） */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                        <span className="flex shrink-0 items-center justify-center text-3xl sm:text-5xl" aria-hidden="true">
                            {props.icon}
                        </span>
                        <div className="min-w-0">
                            <h1 className="break-words text-xl font-bold text-ink sm:text-3xl">
                                {props.title}
                            </h1>
                            <UpdatedAtPill updatedAt={props.updatedAt} className="mt-2 hidden sm:inline-flex" />
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:shrink-0 sm:gap-5">
                        <UpdatedAtPill updatedAt={props.updatedAt} className="sm:hidden" />
                        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                            <button
                                type="button"
                                onClick={props.onClickMemo}
                                className={cn(ROUND_BUTTON_CLASS, "bg-tint text-accent")}
                                aria-label="メモを見る"
                            >
                                <HiOutlineDocumentText className={ROUND_ICON_CLASS} />
                            </button>
                            <button
                                type="button"
                                onClick={props.onClickTag}
                                className={cn(ROUND_BUTTON_CLASS, "bg-tint text-accent")}
                                aria-label="タグを見る"
                            >
                                <HiOutlineTag className={ROUND_ICON_CLASS} />
                            </button>
                            <button
                                type="button"
                                onClick={props.onClickDelete}
                                className={cn(ROUND_BUTTON_CLASS, "bg-danger/15 text-danger")}
                                aria-label="書籍を削除"
                            >
                                <HiOutlineTrash className={ROUND_ICON_CLASS} />
                            </button>
                        </div>
                        <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "hidden md:inline-flex")}>
                            編集
                        </Button>
                    </div>
                </div>

                <div className="mt-10 flex flex-1 flex-col gap-[2.3rem] sm:mt-14 md:gap-[2.8rem]">
                    {/* 書籍の情報（上の段は本の情報の著者、下の段は出版日と自分の読書の記録） */}
                    <div className="rounded-lg border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6">
                        {/* 著者（人数に上限がないため、1人ずつ札にして折り返す） */}
                        <dl>
                            <BookInfoLabel icon={HiOutlineUser}>著者</BookInfoLabel>
                            <dd className="mt-2.5 sm:mt-2">
                                {props.authors.length > 0 ? (
                                    <ul className="flex flex-wrap gap-2">
                                        {props.authors.map((name, index) => (
                                            // 著者は ID を持たず同名もありうるため、表示順を key に含める
                                            <li
                                                key={`${index}-${name}`}
                                                className={cn("max-w-full rounded-full border border-line px-3 py-1", BOOK_INFO_VALUE_CLASS)}
                                            >
                                                {name}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <span className={BOOK_INFO_VALUE_CLASS}>{EMPTY_VALUE}</span>
                                )}
                            </dd>
                        </dl>
                        {/* 出版日・読書状況・現在のページ（640px 未満は縦に並べる） */}
                        <dl className="mt-5 grid grid-cols-1 gap-7 border-t border-line pt-6 sm:mt-5 sm:grid-cols-3 sm:gap-5 sm:pt-5">
                            <div className="min-w-0">
                                <BookInfoLabel icon={IoCalendarOutline}>出版日</BookInfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", BOOK_INFO_VALUE_CLASS)}>{props.publishedDate}</dd>
                            </div>
                            <div className="min-w-0">
                                <BookInfoLabel icon={HiOutlineBookmark}>読書状況</BookInfoLabel>
                                <dd className="mt-2.5 sm:mt-2">
                                    {props.readingStatusLabel === null ? (
                                        <span className={BOOK_INFO_VALUE_CLASS}>{EMPTY_VALUE}</span>
                                    ) : (
                                        // 読書中は書籍一覧と同じく差し色の太字で強調する
                                        <span
                                            className={cn(
                                                "inline-block rounded-full px-3 py-0.5 text-[17px] sm:text-xl",
                                                props.isReading ? "bg-tint font-bold text-accent" : "bg-line text-ink",
                                            )}
                                        >
                                            {props.readingStatusLabel}
                                        </span>
                                    )}
                                </dd>
                            </div>
                            <div className="min-w-0">
                                <BookInfoLabel icon={HiOutlineBookOpen}>現在のページ</BookInfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", BOOK_INFO_VALUE_CLASS)}>{props.currentPage}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* 収録作品（削除済みの作品は末尾に薄く表示する） */}
                    <div>
                        {/* 見出しと作品の追加（作品が多くてもスクロールせずに押せるよう、見出しの右に置く） */}
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="text-lg font-semibold text-ink">収録作品</h2>
                            <Button
                                variant="secondary"
                                onClick={props.onAddWork}
                                className="h-auto shrink-0 gap-1 rounded-full border-tint bg-tint px-2.5 py-1 text-[13px] text-accent enabled:hover:bg-tint enabled:hover:brightness-95 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[15px]"
                            >
                                <HiOutlinePlus strokeWidth={2.5} className="size-3.5 sm:size-4" aria-hidden="true" />
                                作品を追加
                            </Button>
                        </div>
                        <div className="flex flex-col gap-4 sm:gap-6">
                            {props.works.map((work) => (
                                <WorkCard
                                    key={work.id}
                                    work={work}
                                    onSelect={props.onSelectWork}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <MemoViewDialog
                isOpen={props.isMemoDialogOpen}
                onClose={props.onCloseMemo}
                title="メモ"
                memo={props.memo}
            />
            <TagViewDialog
                isOpen={props.isTagDialogOpen}
                onClose={props.onCloseTag}
                tags={props.tags}
            />
            <Dialog
                isOpen={props.isDeleteDialogOpen}
                onClose={props.onCancelDelete}
                title="書籍の削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この書籍を削除しますか？<br />
                        削除後もゴミ箱からいつでも復元できます。
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={props.onCancelDelete} className={DIALOG_BUTTON_CLASS}>
                            キャンセル
                        </Button>
                        <Button variant="danger" onClick={props.onConfirmDelete} className={DIALOG_BUTTON_CLASS}>
                            削除
                        </Button>
                    </div>
                </div>
            </Dialog>
            <ScrollToTopButton />
        </div>
    );
}

type BookInfoLabelPropsType = {
    icon: IconType;
    children: ReactNode;
};

/**
 * 書籍の情報の項目名（アイコン付き）
 */
function BookInfoLabel(props: BookInfoLabelPropsType) {
    const Icon = props.icon;
    return (
        <dt className="flex items-center gap-1.5 text-base font-semibold text-accent sm:text-lg">
            <Icon className="size-4 shrink-0 sm:size-5" aria-hidden="true" />
            {props.children}
        </dt>
    );
}

type UpdatedAtPillPropsType = {
    updatedAt: string;
    className?: string;
};

/**
 * 更新日の表示
 */
function UpdatedAtPill(props: UpdatedAtPillPropsType) {
    return (
        <span className={cn("inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full bg-line px-3 py-1.5 text-xs text-ink-sub sm:text-base", props.className)}>
            <IoCalendarOutline className="size-4" aria-hidden="true" />
            更新日 {props.updatedAt}
        </span>
    );
}
