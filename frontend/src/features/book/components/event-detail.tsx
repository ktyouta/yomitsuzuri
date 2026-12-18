import { Button, Dialog, ErrorAlert, InfoLabel, LoadingOverlay, UpdatedDateBadge } from '@/components';
import { cn } from '@/utils/cn';
import { HiArrowLeft, HiOutlineChevronLeft, HiOutlineClock, HiOutlineDocumentText, HiOutlineTrash } from 'react-icons/hi2';

type PropsType = {
    workTitle: string;
    updatedAt: string;
    isDeleted: boolean;
    occurredTiming: string;
    content: string;
    errMessage: string;
    isLoading: boolean;
    onBack: () => void;
    onStartEdit: () => void;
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
};

// 編集ボタンの大きさ（ワード詳細と同じ）
const EDIT_BUTTON_CLASS = "h-10 shrink-0 px-6 sm:h-12 sm:px-8";
// 削除済みの出来事の操作のエリアの枠（ワード詳細と同じ。640px 未満は説明の下にボタンを置く）
const ACTION_AREA_CLASS = "flex flex-col gap-4 rounded-lg border-2 p-5 sm:flex-row sm:items-center sm:justify-between";
// 削除済みの出来事の操作のエリアのボタンの大きさ（ワード詳細と同じ）
const ACTION_BUTTON_CLASS = "shrink-0 px-8";
// 丸いアイコンボタンの大きさ（ワード詳細と同じ。640px 未満は小さくする）
const ROUND_BUTTON_CLASS = "shrink-0 rounded-full p-[9px] hover:brightness-95 sm:p-[11px]";
// 丸いアイコンボタンの中のアイコンの大きさ（ワード詳細と同じ）
const ROUND_ICON_CLASS = "size-[22px] sm:size-[26px]";
// ダイアログの中のボタンの大きさ（ワード詳細と同じ）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";
// 情報カードの値の文字（項目名より大きくして、値を主役にする）
const INFO_VALUE_CLASS = "break-words text-[17px] text-ink sm:text-xl";
// 情報カードの枠
const CARD_CLASS = "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/**
 * 出来事詳細の閲覧モード（作品へ戻る・見出し・操作・出来事の情報）
 * 削除されていない出来事は見出しに削除・編集を、削除済みの出来事は画面下部に復元・完全削除を置く
 */
export function EventDetail(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {props.isLoading && <LoadingOverlay />}
            {/* 作品へ戻る（640px 未満は矢印だけにする。768px 未満は、編集ボタンも同じ行の右に置く） */}
            <div className="flex w-full items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex min-w-0 items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label={`作品「${props.workTitle}」に戻る`}
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 shrink-0 sm:block" />
                    <span className="hidden truncate text-base sm:inline">
                        作品：{props.workTitle}
                    </span>
                </button>
                {/* 削除済みの出来事は編集できないため、編集ボタンを出さない */}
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

                {/* 見出し・更新日・操作（ワード詳細と同じ並び。640px 未満は、更新日と操作を見出しの下の行に並べる） */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="min-w-0">
                            {/* 出来事には名前に当たる項目がないため、見出しは固定にする。削除済みの札は、他の詳細画面と同じく見出しの文字のすぐ後ろに置く */}
                            <h1 className="break-words text-xl font-bold text-ink sm:text-3xl">
                                出来事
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
                        {/* 削除済みの出来事の操作（復元・完全削除）は、画面下部に置く */}
                        {!props.isDeleted && (
                            <>
                                <button
                                    type="button"
                                    onClick={props.onClickDelete}
                                    className={cn(ROUND_BUTTON_CLASS, "bg-danger/15 text-danger")}
                                    aria-label="出来事を削除"
                                >
                                    <HiOutlineTrash className={ROUND_ICON_CLASS} />
                                </button>
                                <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "hidden md:inline-flex")}>
                                    編集
                                </Button>
                            </>
                        )}
                    </div>
                </div>
                <div className="mt-10 flex flex-1 flex-col gap-[2.3rem] sm:mt-14 md:gap-[2.8rem]">
                    {/* 出来事の情報（上の段は短い値、下の段は長くなりうる文章） */}
                    <div className={cn(CARD_CLASS, "p-5 sm:p-6")}>
                        <dl>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineClock}>発生タイミング</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.occurredTiming}</dd>
                            </div>
                        </dl>
                        {/* 内容（上の段が発生タイミングだけで短いため、内容の段に高さをとって釣り合わせる） */}
                        <dl className="mt-8 flex min-h-[120px] flex-col border-t border-line pt-6 sm:pt-5 md:min-h-[200px]">
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineDocumentText}>内容</InfoLabel>
                                {/* 入力した改行を保つ */}
                                <dd className={cn("mt-2.5 whitespace-pre-wrap sm:mt-2", INFO_VALUE_CLASS)}>{props.content}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* 削除済みの出来事の操作（戻せない完全削除を、戻せる削除と見分けられるよう、見出しの操作とは分けて説明付きで置く） */}
                    {props.isDeleted && (
                        <div className="mt-auto flex flex-col gap-4 border-t border-line pt-6">
                            <div className={cn(ACTION_AREA_CLASS, "border-accent/30 bg-accent/5")}>
                                <div>
                                    <p className="text-base font-semibold text-accent">出来事の復元</p>
                                    <p className="mt-1 text-base text-ink-sub">
                                        この出来事を復元します。復元後は、出来事を編集できます。
                                    </p>
                                </div>
                                <Button variant="primary" onClick={props.onClickRestore} className={ACTION_BUTTON_CLASS}>
                                    復元
                                </Button>
                            </div>
                            <div className={cn(ACTION_AREA_CLASS, "border-danger-border bg-danger-bg")}>
                                <div>
                                    <p className="text-base font-semibold text-danger">出来事の完全削除</p>
                                    <p className="mt-1 text-base text-ink-sub">
                                        この出来事を完全に削除します。削除後は元に戻せません。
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
            <Dialog
                isOpen={props.isRestoreDialogOpen}
                onClose={props.onCancelRestore}
                title="出来事の復元"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">この出来事を復元しますか？</p>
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
                title="出来事の削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">この出来事を削除しますか？</p>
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
                title="出来事の完全削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この出来事を完全に削除しますか？<br />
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
