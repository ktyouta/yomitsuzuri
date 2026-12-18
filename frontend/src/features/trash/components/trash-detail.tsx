import { Button, Dialog, ErrorAlert, InfoLabel, LoadingOverlay, ScrollToTopButton, UpdatedDateBadge } from '@/components';
import { MemoViewDialog } from '@/components/layouts/memo-view-dialog/memo-view-dialog';
import { TagViewDialog } from '@/components/layouts/tag-view-dialog/tag-view-dialog';
import { cn } from '@/utils/cn';
import { HiArrowLeft, HiOutlineBookOpen, HiOutlineBookmark, HiOutlineChevronLeft, HiOutlineDocumentText, HiOutlineTag, HiOutlineUser } from 'react-icons/hi2';
import { IoCalendarOutline } from 'react-icons/io5';
import { EMPTY_VALUE } from '@/constants/empty-value';
import { type TrashWorkViewType } from '../hooks/use-trash-detail';
import { TrashWorkItem } from './trash-work-item';

type PropsType = {
    title: string;
    icon: string;
    authors: string[];
    publishedDate: string;
    readingStatusLabel: string | null;
    isReading: boolean;
    currentPage: string;
    updatedAt: string;
    works: TrashWorkViewType[];
    memo: string;
    tags: string[];
    errMessage: string;
    isLoading: boolean;
    onBack: () => void;
    isRestoreDialogOpen: boolean;
    onClickRestore: () => void;
    onCancelRestore: () => void;
    onConfirmRestore: () => void;
    isHardDeleteDialogOpen: boolean;
    onClickHardDelete: () => void;
    onCancelHardDelete: () => void;
    onConfirmHardDelete: () => void;
    isMemoDialogOpen: boolean;
    onClickMemo: () => void;
    onCloseMemo: () => void;
    isTagDialogOpen: boolean;
    onClickTag: () => void;
    onCloseTag: () => void;
};

// 丸いアイコンボタンの大きさ（書籍詳細と同じ。640px 未満は小さくする）
const ROUND_BUTTON_CLASS = "shrink-0 rounded-full p-[9px] hover:brightness-95 sm:p-[11px]";
// 丸いアイコンボタンの中のアイコンの大きさ（書籍詳細と同じ）
const ROUND_ICON_CLASS = "size-[22px] sm:size-[26px]";
// ダイアログの中のボタンの大きさ（書籍詳細と同じ）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";
// 書籍の情報の値の文字（書籍詳細と同じ。項目名より大きくして、値を主役にする）
const BOOK_INFO_VALUE_CLASS = "break-words text-[17px] text-ink sm:text-xl";
// 復元・完全削除のエリアの枠（削除済みの作品詳細と同じ。640px 未満は説明の下にボタンを置く）
const ACTION_AREA_CLASS = "flex flex-col gap-4 rounded-lg border-2 p-5 sm:flex-row sm:items-center sm:justify-between";
// 復元・完全削除のエリアのボタンの大きさ（削除済みの作品詳細と同じ）
const ACTION_BUTTON_CLASS = "shrink-0 px-8";

/**
 * ゴミ箱の書籍の詳細（書籍詳細の閲覧モードと同じ並びの読み取り専用の表示と、画面下部の復元・完全削除）
 */
export function TrashDetail(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label="ゴミ箱に戻る"
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 sm:block" />
                    <span className="hidden text-[13px] sm:inline sm:text-base">
                        ゴミ箱に戻る
                    </span>
                </button>
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-8 pt-3 sm:px-6 sm:pt-4 lg:px-8">
                {props.errMessage && (
                    <ErrorAlert className="mb-4">
                        <p>{props.errMessage}</p>
                    </ErrorAlert>
                )}

                {/* アイコン・タイトル・削除済みの札・更新日・メモとタグ（640px 未満は、更新日とメモ・タグをタイトルの下の行に並べる） */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                        <span className="flex shrink-0 items-center justify-center text-3xl sm:text-5xl" aria-hidden="true">
                            {props.icon}
                        </span>
                        <div className="min-w-0">
                            {/* 削除済みの札はタイトルの文字と同じ流れに置き、長いタイトルが折り返しても最終行のすぐ後ろに付くようにする */}
                            <h1 className="break-words text-xl font-bold text-ink sm:text-3xl">
                                {props.title}
                                <span className="ml-4 inline-block whitespace-nowrap rounded-full bg-line px-3 py-1 align-middle text-xs font-normal text-ink-sub sm:ml-5 sm:text-sm">
                                    削除済み
                                </span>
                            </h1>
                            <UpdatedDateBadge updatedAt={props.updatedAt} className="mt-2 hidden sm:inline-flex" />
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:shrink-0 sm:gap-5">
                        <UpdatedDateBadge updatedAt={props.updatedAt} className="sm:hidden" />
                        {/* ゴミ箱の書籍は削除・編集できないため、メモとタグを見るボタンだけを置く */}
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
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex flex-1 flex-col gap-[2.3rem] sm:mt-14 md:gap-[2.8rem]">
                    {/* 書籍の情報（上の段は本の情報の著者、下の段は出版日と自分の読書の記録） */}
                    <div className="rounded-lg border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6">
                        {/* 著者（人数に上限がないため、1人ずつ札にして折り返す） */}
                        <dl>
                            <InfoLabel icon={HiOutlineUser}>著者</InfoLabel>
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
                                <InfoLabel icon={IoCalendarOutline}>出版日</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", BOOK_INFO_VALUE_CLASS)}>{props.publishedDate}</dd>
                            </div>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineBookmark}>読書状況</InfoLabel>
                                <dd className="mt-2.5 sm:mt-2">
                                    {props.readingStatusLabel === null ? (
                                        <span className={BOOK_INFO_VALUE_CLASS}>{EMPTY_VALUE}</span>
                                    ) : (
                                        // 読書中は書籍詳細と同じく差し色の太字で強調する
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
                                <InfoLabel icon={HiOutlineBookOpen}>現在のページ</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", BOOK_INFO_VALUE_CLASS)}>{props.currentPage}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* 収録作品（書籍の復元で、すべて一緒に戻る） */}
                    <div>
                        {/* 書籍詳細は見出しの行に［作品を追加］があり、その高さの分だけ見出しの下が空くため、640px 以上は余白を足してそろえる */}
                        <h2 className="mb-5 text-lg font-semibold text-ink sm:mb-6">収録作品</h2>
                        <ul className="flex flex-col gap-4 sm:gap-6">
                            {props.works.map((work) => (
                                <TrashWorkItem key={work.id} work={work} />
                            ))}
                        </ul>
                    </div>

                    {/* 復元・完全削除（戻せない完全削除を、戻せる復元と見分けられるよう、説明付きで分けて置く） */}
                    <div className="mt-auto flex flex-col gap-4 border-t border-line pt-6">
                        <div className={cn(ACTION_AREA_CLASS, "border-accent/30 bg-accent/5")}>
                            <div>
                                <p className="text-base font-semibold text-accent">書籍の復元</p>
                                <p className="mt-1 text-base text-ink-sub">
                                    この書籍を復元します。作品・登場人物などの記録も、あわせて復元されます。
                                </p>
                            </div>
                            <Button variant="primary" onClick={props.onClickRestore} className={ACTION_BUTTON_CLASS}>
                                復元
                            </Button>
                        </div>
                        <div className={cn(ACTION_AREA_CLASS, "border-danger-border bg-danger-bg")}>
                            <div>
                                <p className="text-base font-semibold text-danger">書籍の完全削除</p>
                                <p className="mt-1 text-base text-ink-sub">
                                    この書籍を完全に削除します。作品・登場人物などの記録も、あわせて削除されます。削除後は元に戻せません。
                                </p>
                            </div>
                            <Button variant="danger" onClick={props.onClickHardDelete} className={ACTION_BUTTON_CLASS}>
                                完全に削除
                            </Button>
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
                isOpen={props.isRestoreDialogOpen}
                onClose={props.onCancelRestore}
                title="書籍の復元"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この書籍を復元しますか？<br />
                        作品・登場人物などの記録も、あわせて復元されます。
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={props.onCancelRestore} className={DIALOG_BUTTON_CLASS}>
                            キャンセル
                        </Button>
                        <Button variant="primary" onClick={props.onConfirmRestore} className={DIALOG_BUTTON_CLASS}>
                            復元
                        </Button>
                    </div>
                </div>
            </Dialog>
            <Dialog
                isOpen={props.isHardDeleteDialogOpen}
                onClose={props.onCancelHardDelete}
                title="書籍の完全削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この書籍を完全に削除しますか？<br />
                        作品・登場人物などの記録も、あわせて削除されます。<br />
                        完全に削除すると、元に戻せません。
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={props.onCancelHardDelete} className={DIALOG_BUTTON_CLASS}>
                            キャンセル
                        </Button>
                        <Button variant="danger" onClick={props.onConfirmHardDelete} className={DIALOG_BUTTON_CLASS}>
                            完全に削除
                        </Button>
                    </div>
                </div>
            </Dialog>
            <ScrollToTopButton />
        </div>
    );
}
