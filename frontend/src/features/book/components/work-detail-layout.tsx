import { Button, Dialog, ErrorAlert, LoadingOverlay, UpdatedDateBadge } from '@/components';
import { cn } from '@/utils/cn';
import { type ReactNode } from 'react';
import { HiArrowLeft, HiOutlineChevronLeft, HiOutlineDocumentDuplicate, HiOutlineTrash } from 'react-icons/hi2';
import { WorkContentCopyDialogContainer } from './work-content-copy-dialog-container';
import { WorkDetailTabs } from './work-detail-tabs';

type PropsType = {
    workId: string;
    title: string;
    icon: string;
    bookTitle: string;
    updatedAt: string;
    isDeleted: boolean;
    errMessage: string;
    isLoading: boolean;
    onBack: () => void;
    onStartEdit: () => void;
    isContentCopyDialogOpen: boolean;
    onClickContentCopy: () => void;
    onCloseContentCopy: () => void;
    isDeleteDialogOpen: boolean;
    onClickDelete: () => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    isRestoreDialogOpen: boolean;
    onClickRestore: () => void;
    onCancelRestore: () => void;
    onConfirmRestore: () => void;
    isHardDeleteDialogOpen: boolean;
    onClickHardDelete: () => void;
    onCancelHardDelete: () => void;
    onConfirmHardDelete: () => void;
    // 選択中のタブの内容
    children: ReactNode;
};

// 編集ボタンの大きさ（書籍詳細と同じ）
const EDIT_BUTTON_CLASS = "h-10 shrink-0 px-6 sm:h-12 sm:px-8";
// 丸いアイコンボタンの大きさ（書籍詳細と同じ。640px 未満は小さくする）
const ROUND_BUTTON_CLASS = "shrink-0 rounded-full p-[9px] hover:brightness-95 sm:p-[11px]";
// 丸いアイコンボタンの中のアイコンの大きさ（書籍詳細と同じ）
const ROUND_ICON_CLASS = "size-[22px] sm:size-[26px]";
// ダイアログの中のボタンの大きさ（書籍詳細と同じ）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";
// 削除済みの作品の操作のエリアの枠（640px 未満は説明の下にボタンを置く）
const ACTION_AREA_CLASS = "flex flex-col gap-4 rounded-lg border-2 p-5 sm:flex-row sm:items-center sm:justify-between";
// 削除済みの作品の操作のエリアのボタンの大きさ
const ACTION_BUTTON_CLASS = "shrink-0 px-8";

/**
 * 作品詳細の共通レイアウト（書籍へ戻る・見出し・更新日・コピーボタン・削除ボタン・編集ボタン・タブと、選択中のタブの内容）
 * コピーボタン・削除ボタン・編集ボタンは作品そのものを操作するもので、どのタブを開いていても同じため、見出しに置く
 * 削除済みの作品は、画面下部に復元・完全削除を置く
 */
export function WorkDetailLayout(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            {/* 書籍へ戻る（640px 未満は矢印だけにする。768px 未満は、編集ボタンも同じ行の右に置く） */}
            <div className="flex w-full items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex min-w-0 items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label={`書籍「${props.bookTitle}」に戻る`}
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 shrink-0 sm:block" />
                    <span className="hidden truncate text-base sm:inline">
                        書籍：{props.bookTitle}
                    </span>
                </button>
                {/* 削除済みの作品は編集できないため、編集ボタンを出さない */}
                {!props.isDeleted && (
                    <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "md:hidden")}>
                        編集
                    </Button>
                )}
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-8 pt-3 sm:px-6 sm:pt-4 lg:px-8">
                {props.errMessage && (
                    <ErrorAlert className="mb-4">
                        <p>{props.errMessage}</p>
                    </ErrorAlert>
                )}

                {/* アイコン・作品名・更新日・操作（書籍詳細と同じ並び。640px 未満は、更新日と操作を作品名の下の行に並べる） */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                        <span className="flex shrink-0 items-center justify-center text-3xl sm:text-5xl" aria-hidden="true">
                            {props.icon}
                        </span>
                        <div className="min-w-0">
                            {/* 削除済みの札はタイトルの文字と同じ流れに置き、長いタイトルが折り返しても最終行のすぐ後ろに付くようにする */}
                            <h1 className="break-words text-xl font-bold text-ink sm:text-3xl">
                                {props.title}
                                {props.isDeleted && (
                                    <span className="ml-4 inline-block whitespace-nowrap rounded-full bg-line px-3 py-1 align-middle text-xs font-normal text-ink-sub sm:ml-5 sm:text-sm">
                                        削除済み
                                    </span>
                                )}
                            </h1>
                            <UpdatedDateBadge updatedAt={props.updatedAt} className="mt-2 hidden sm:inline-flex" />
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:shrink-0 sm:gap-5">
                        <UpdatedDateBadge updatedAt={props.updatedAt} className="sm:hidden" />
                        {/* 削除済みの作品はコピー・削除・編集できないため、ボタンを出さない */}
                        {!props.isDeleted && (
                            <>
                                <button
                                    type="button"
                                    onClick={props.onClickDelete}
                                    className={cn(ROUND_BUTTON_CLASS, "ml-auto bg-danger/15 text-danger")}
                                    aria-label="作品を削除"
                                >
                                    <HiOutlineTrash className={ROUND_ICON_CLASS} />
                                </button>
                                {/* 別の作品からのコピー（768px 未満は幅が足りないため、アイコンだけにする） */}
                                <button
                                    type="button"
                                    onClick={props.onClickContentCopy}
                                    className={cn(ROUND_BUTTON_CLASS, "bg-tint text-accent md:hidden")}
                                    aria-label="別の作品からコピー"
                                >
                                    <HiOutlineDocumentDuplicate className={ROUND_ICON_CLASS} />
                                </button>
                                <Button variant="secondary" onClick={props.onClickContentCopy} className={cn(EDIT_BUTTON_CLASS, "hidden md:inline-flex")}>
                                    <HiOutlineDocumentDuplicate className="size-5 shrink-0" aria-hidden="true" />
                                    別の作品からコピー
                                </Button>
                                <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "hidden md:inline-flex")}>
                                    編集
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* 削除済みの作品は、概要以外のタブに表示できるもの（人物等の一覧）がないため、タブを出さない */}
                {!props.isDeleted && (
                    <div className="mt-6 sm:mt-10">
                        <WorkDetailTabs workId={props.workId} />
                    </div>
                )}

                <div className={cn("mt-6 flex flex-1 flex-col sm:mt-8", props.isDeleted && "gap-[2.3rem] md:gap-[2.8rem]")}>
                    {props.children}

                    {/* 削除済みの作品の操作（戻せない完全削除を、戻せる削除と見分けられるよう、見出しの操作とは分けて説明付きで置く） */}
                    {props.isDeleted && (
                        <div className="mt-auto flex flex-col gap-4 border-t border-line pt-6">
                            <div className={cn(ACTION_AREA_CLASS, "border-accent/30 bg-accent/5")}>
                                <div>
                                    <p className="text-base font-semibold text-accent">作品の復元</p>
                                    <p className="mt-1 text-base text-ink-sub">
                                        この作品を復元します。登場人物などの記録も、あわせて復元されます。復元後は、作品を編集できます。
                                    </p>
                                </div>
                                <Button variant="primary" onClick={props.onClickRestore} className={ACTION_BUTTON_CLASS}>
                                    復元
                                </Button>
                            </div>
                            <div className={cn(ACTION_AREA_CLASS, "border-danger-border bg-danger-bg")}>
                                <div>
                                    <p className="text-base font-semibold text-danger">作品の完全削除</p>
                                    <p className="mt-1 text-base text-ink-sub">
                                        この作品を完全に削除します。登場人物などの記録も、あわせて削除されます。削除後は元に戻せません。
                                    </p>
                                </div>
                                <Button variant="danger" onClick={props.onClickHardDelete} className={ACTION_BUTTON_CLASS}>
                                    完全に削除
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* 開いている間だけ表示する（開くたびに、検索条件と選択を初めからにするため） */}
            {props.isContentCopyDialogOpen && (
                <WorkContentCopyDialogContainer
                    workId={props.workId}
                    workTitle={props.title}
                    onClose={props.onCloseContentCopy}
                />
            )}
            <Dialog
                isOpen={props.isRestoreDialogOpen}
                onClose={props.onCancelRestore}
                title="作品の復元"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この作品を復元しますか？<br />
                        登場人物などの記録も、あわせて復元されます。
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
                isOpen={props.isDeleteDialogOpen}
                onClose={props.onCancelDelete}
                title="作品の削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この作品を削除しますか？<br />
                        登場人物などの記録も、あわせて削除されます。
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
            <Dialog
                isOpen={props.isHardDeleteDialogOpen}
                onClose={props.onCancelHardDelete}
                title="作品の完全削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この作品を完全に削除しますか？<br />
                        登場人物などの記録も、あわせて削除されます。<br />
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
        </div>
    );
}
