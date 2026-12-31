import { Button, Dialog, ErrorAlert, InfoLabel, LoadingOverlay, UpdatedDateBadge } from '@/components';
import { cn } from '@/utils/cn';
import { HiArrowLeft, HiOutlineBriefcase, HiOutlineCake, HiOutlineChevronLeft, HiOutlineDocumentText, HiOutlinePlus, HiOutlineSparkles, HiOutlineTrash, HiOutlineUser } from 'react-icons/hi2';
import { type CharacterRelationConfirmKindType, type CharacterRelationViewType } from '../hooks/use-character-relation-actions';
import { type CharacterRelationDialogTargetType } from '../hooks/use-character-relation-dialog';
import { CharacterRelationConfirmDialog } from './character-relation-confirm-dialog';
import { CharacterRelationDialogContainer } from './character-relation-dialog-container';
import { CharacterRelationRow } from './character-relation-row';

type PropsType = {
    name: string;
    icon: string;
    workTitle: string;
    updatedAt: string;
    isDeleted: boolean;
    age: string;
    gender: string;
    occupation: string;
    characteristic: string;
    memo: string;
    relations: CharacterRelationViewType[];
    relationErrMessage: string;
    isRelationLoading: boolean;
    openedMenuRelationId: string | null;
    onOpenRelationMenu: (relationId: string) => void;
    onCloseRelationMenu: () => void;
    onClickAddRelation: () => void;
    onClickEditRelation: (relation: CharacterRelationViewType) => void;
    onClickDeleteRelation: (relationId: string) => void;
    onClickRestoreRelation: (relationId: string) => void;
    onClickHardDeleteRelation: (relationId: string) => void;
    relationConfirmKind: CharacterRelationConfirmKindType | null;
    onCancelRelationConfirm: () => void;
    onConfirmRelation: () => void;
    workId: string;
    relationDialogTarget: CharacterRelationDialogTargetType | null;
    onRelationSaved: () => void;
    onCloseRelationDialog: () => void;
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

// 関係の追加ボタンの見た目（作品詳細の人物の追加と同じ）
const ADD_BUTTON_CLASS = "h-auto shrink-0 gap-1 rounded-full border-tint bg-tint px-2.5 py-1 text-[13px] text-accent enabled:hover:bg-tint enabled:hover:brightness-95 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[15px]";
// 編集ボタンの大きさ（作品詳細と同じ）
const EDIT_BUTTON_CLASS = "h-10 shrink-0 px-6 sm:h-12 sm:px-8";
// 削除済みの人物の操作のエリアの枠（640px 未満は説明の下にボタンを置く）
const ACTION_AREA_CLASS = "flex flex-col gap-4 rounded-lg border-2 p-5 sm:flex-row sm:items-center sm:justify-between";
// 削除済みの人物の操作のエリアのボタンの大きさ
const ACTION_BUTTON_CLASS = "shrink-0 px-8";
// 丸いアイコンボタンの大きさ（作品詳細と同じ。640px 未満は小さくする）
const ROUND_BUTTON_CLASS = "shrink-0 rounded-full p-[9px] hover:brightness-95 sm:p-[11px]";
// 丸いアイコンボタンの中のアイコンの大きさ（作品詳細と同じ）
const ROUND_ICON_CLASS = "size-[22px] sm:size-[26px]";
// ダイアログの中のボタンの大きさ（作品詳細と同じ）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";

// 情報カードの値の文字（書籍詳細と同じ。項目名より大きくして、値を主役にする）
const INFO_VALUE_CLASS = "break-words text-[17px] text-ink sm:text-xl";
// 情報カードの枠（書籍詳細と同じ）
const CARD_CLASS = "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/**
 * 人物詳細の閲覧モード（作品へ戻る・見出し・操作・人物の情報・関係）
 * 削除されていない人物は見出しに削除・編集を、削除済みの人物は画面下部に復元・完全削除を置く
 */
export function CharacterDetail(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {(props.isLoading || props.isRelationLoading) && <LoadingOverlay />}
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
                {/* 削除済みの人物は編集できないため、編集ボタンを出さない */}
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

                {/* アイコン・人物名・更新日・操作（作品詳細と同じ並び。640px 未満は、更新日と操作を人物名の下の行に並べる） */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                        <span className="flex shrink-0 items-center justify-center text-3xl sm:text-5xl" aria-hidden="true">
                            {props.icon}
                        </span>
                        <div className="min-w-0">
                            {/* 削除済みの札は名前の文字と同じ流れに置き、長い名前が折り返しても最終行のすぐ後ろに付くようにする */}
                            <h1 className="break-words text-xl font-bold text-ink sm:text-3xl">
                                {props.name}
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
                        {/* 削除済みの人物の操作（復元・完全削除）は、画面下部に置く */}
                        {!props.isDeleted && (
                            <>
                                <button
                                    type="button"
                                    onClick={props.onClickDelete}
                                    className={cn(ROUND_BUTTON_CLASS, "bg-danger/15 text-danger")}
                                    aria-label="人物を削除"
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
                    {/* 人物の情報（上の段は短い値、下の段は長くなりうる文章） */}
                    <div className={cn(CARD_CLASS, "p-5 sm:p-6")}>
                        {/* 年齢・性別・職業（640px 未満は縦に並べる） */}
                        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-5">
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineCake}>年齢</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.age}</dd>
                            </div>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineUser}>性別</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.gender}</dd>
                            </div>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineBriefcase}>職業</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.occupation}</dd>
                            </div>
                        </dl>
                        {/* 特徴・メモ（入力した改行を保つ） */}
                        <dl className="mt-8 flex flex-col gap-7 border-t border-line pt-6 sm:gap-14 sm:pt-5">
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineSparkles}>特徴</InfoLabel>
                                <dd className={cn("mt-2.5 whitespace-pre-wrap sm:mt-2", INFO_VALUE_CLASS)}>{props.characteristic}</dd>
                            </div>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineDocumentText}>メモ</InfoLabel>
                                <dd className={cn("mt-2.5 whitespace-pre-wrap sm:mt-2", INFO_VALUE_CLASS)}>{props.memo}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* 関係（削除済みの人物の関係は取得されず常に空のため、セクションを出さない） */}
                    {!props.isDeleted && (
                        <section>
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="text-lg font-semibold text-ink">関係</h2>
                                <Button variant="secondary" onClick={props.onClickAddRelation} className={ADD_BUTTON_CLASS}>
                                    <HiOutlinePlus strokeWidth={2.5} className="size-3.5 sm:size-4" aria-hidden="true" />
                                    関係を追加
                                </Button>
                            </div>
                            {props.relationErrMessage && (
                                <ErrorAlert className="mb-4">
                                    <p>{props.relationErrMessage}</p>
                                </ErrorAlert>
                            )}
                            {props.relations.length > 0 ? (
                                <ul className="flex flex-col gap-3">
                                    {props.relations.map((relation) => (
                                        <CharacterRelationRow
                                            key={relation.id}
                                            relation={relation}
                                            isMenuOpen={props.openedMenuRelationId === relation.id}
                                            onOpenMenu={props.onOpenRelationMenu}
                                            onCloseMenu={props.onCloseRelationMenu}
                                            onEdit={props.onClickEditRelation}
                                            onDelete={props.onClickDeleteRelation}
                                            onRestore={props.onClickRestoreRelation}
                                            onHardDelete={props.onClickHardDeleteRelation}
                                        />
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-base text-ink-sub sm:text-[17px]">
                                    関係はありません
                                </p>
                            )}
                        </section>
                    )}

                    {/* 削除済みの人物の操作（戻せない完全削除を、戻せる削除と見分けられるよう、見出しの操作とは分けて説明付きで置く） */}
                    {props.isDeleted && (
                        <div className="mt-auto flex flex-col gap-4 border-t border-line pt-6">
                            <div className={cn(ACTION_AREA_CLASS, "border-accent/30 bg-accent/5")}>
                                <div>
                                    <p className="text-base font-semibold text-accent">人物の復元</p>
                                    <p className="mt-1 text-base text-ink-sub">
                                        この人物を復元します。復元後は、人物を編集できます。
                                    </p>
                                </div>
                                <Button variant="primary" onClick={props.onClickRestore} className={ACTION_BUTTON_CLASS}>
                                    復元
                                </Button>
                            </div>
                            <div className={cn(ACTION_AREA_CLASS, "border-danger-border bg-danger-bg")}>
                                <div>
                                    <p className="text-base font-semibold text-danger">人物の完全削除</p>
                                    <p className="mt-1 text-base text-ink-sub">
                                        この人物を完全に削除します。削除後は元に戻せません。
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
                title="人物の復元"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">この人物を復元しますか？</p>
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
                title="人物の削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">この人物を削除しますか？</p>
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
                title="人物の完全削除"
                size="small"
            >
                <div className="flex flex-col gap-6">
                    <p className="text-base text-ink">
                        この人物を完全に削除しますか？<br />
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
            <CharacterRelationConfirmDialog
                kind={props.relationConfirmKind}
                onCancel={props.onCancelRelationConfirm}
                onConfirm={props.onConfirmRelation}
            />
            {/* 開いている間だけ表示する（開くたびにフォームの初期値とエラーを作り直すため） */}
            {props.relationDialogTarget && (
                <CharacterRelationDialogContainer
                    workId={props.workId}
                    target={props.relationDialogTarget}
                    onSaved={props.onRelationSaved}
                    onClose={props.onCloseRelationDialog}
                />
            )}
        </div>
    );
}
