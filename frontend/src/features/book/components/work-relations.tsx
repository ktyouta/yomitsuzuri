import { Button, ErrorAlert, LoadingOverlay, Select } from '@/components';
import { type ChangeEvent } from 'react';
import { HiOutlineLink, HiOutlinePlus, HiOutlineShare } from 'react-icons/hi2';
import { type CharacterRelationConfirmKindType, type CharacterRelationViewType } from '../hooks/use-character-relation-actions';
import { type CharacterRelationDialogTargetType } from '../hooks/use-character-relation-dialog';
import { CharacterRelationConfirmDialog } from './character-relation-confirm-dialog';
import { CharacterRelationDialogContainer } from './character-relation-dialog-container';
import { CharacterRelationRow } from './character-relation-row';
import { WorkDetailTabEmpty } from './work-detail-tab-empty';

type SelectOptionType = {
    label: string;
    value: string;
};

type PropsType = {
    relations: CharacterRelationViewType[];
    hasRelations: boolean;
    filterCharacterId: string;
    filterOptions: SelectOptionType[];
    onChangeFilter: (e: ChangeEvent<HTMLSelectElement>) => void;
    errMessage: string;
    isLoading: boolean;
    openedMenuRelationId: string | null;
    onOpenMenu: (relationId: string) => void;
    onCloseMenu: () => void;
    onClickAddRelation: () => void;
    onClickGraph: () => void;
    onClickEdit: (relation: CharacterRelationViewType) => void;
    onClickDelete: (relationId: string) => void;
    onClickRestore: (relationId: string) => void;
    onClickHardDelete: (relationId: string) => void;
    confirmKind: CharacterRelationConfirmKindType | null;
    onCancelConfirm: () => void;
    onConfirm: () => void;
    workId: string;
    dialogTarget: CharacterRelationDialogTargetType | null;
    onSaved: () => void;
    onCloseDialog: () => void;
};

// 関係の追加ボタンの見た目（作品詳細の人物の追加と同じ）
const ADD_BUTTON_CLASS = "h-auto shrink-0 gap-1 rounded-full border-tint bg-tint px-2.5 py-1 text-[13px] text-accent enabled:hover:bg-tint enabled:hover:brightness-95 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[15px]";
// 相関図に移るボタンの見た目（追加ボタンと同じ形・大きさにし、主な操作である追加と見分けられるよう、白地に枠線・薄い文字色の控えめな見た目にする）
const GRAPH_BUTTON_CLASS = "h-auto shrink-0 gap-1 rounded-full border-line bg-surface px-2.5 py-1 text-[13px] text-ink-sub enabled:hover:bg-surface enabled:hover:brightness-95 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[15px]";

/**
 * 作品詳細の関係タブ（関係の一覧・人物での絞り込み・追加・人物相関図への移動と、行ごとの操作。削除済みの関係は末尾に薄く表示する）
 */
export function WorkRelations(props: PropsType) {

    return (
        <section>
            {props.isLoading && <LoadingOverlay />}
            {/* 絞り込みと追加（関係が多くてもスクロールせずに使えるよう、一覧の上に置く）
                640px 未満は、3つを1行に収めて隙間を作らないよう、ラベルを画面に出さず（読み上げ用には残す）、絞り込みを残りの幅いっぱいに広げる */}
            <div className="mb-4 sm:mb-10 flex items-center justify-between gap-3 sm:gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
                    <label htmlFor="work-relations-filter" className="sr-only shrink-0 text-base text-ink-sub sm:not-sr-only">
                        人物で絞り込み
                    </label>
                    <Select
                        id="work-relations-filter"
                        className="h-10 w-full min-w-0 rounded-lg px-3 text-base sm:h-12 sm:w-56"
                        options={props.filterOptions}
                        value={props.filterCharacterId}
                        onChange={props.onChangeFilter}
                    />
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <Button variant="secondary" onClick={props.onClickGraph} className={GRAPH_BUTTON_CLASS}>
                        <HiOutlineShare strokeWidth={2} className="size-3.5 sm:size-4" aria-hidden="true" />
                        相関図
                    </Button>
                    <Button variant="secondary" onClick={props.onClickAddRelation} className={ADD_BUTTON_CLASS}>
                        <HiOutlinePlus strokeWidth={2.5} className="size-3.5 sm:size-4" aria-hidden="true" />
                        関係を追加
                    </Button>
                </div>
            </div>
            {props.errMessage && (
                <ErrorAlert className="mb-4">
                    <p>{props.errMessage}</p>
                </ErrorAlert>
            )}
            {props.relations.length > 0 ? (
                <ul className="flex flex-col gap-3 sm:gap-5">
                    {props.relations.map((relation) => (
                        <CharacterRelationRow
                            key={relation.id}
                            relation={relation}
                            isMenuOpen={props.openedMenuRelationId === relation.id}
                            onOpenMenu={props.onOpenMenu}
                            onCloseMenu={props.onCloseMenu}
                            onEdit={props.onClickEdit}
                            onDelete={props.onClickDelete}
                            onRestore={props.onClickRestore}
                            onHardDelete={props.onClickHardDelete}
                        />
                    ))}
                </ul>
            ) : (
                <WorkDetailTabEmpty
                    icon={HiOutlineLink}
                    message={props.hasRelations ? 'この人物の関係はありません。' : 'まだ関係が登録されていません。'}
                />
            )}
            <CharacterRelationConfirmDialog
                kind={props.confirmKind}
                onCancel={props.onCancelConfirm}
                onConfirm={props.onConfirm}
            />
            {/* 開いている間だけ表示する（開くたびにフォームの初期値とエラーを作り直すため） */}
            {props.dialogTarget && (
                <CharacterRelationDialogContainer
                    workId={props.workId}
                    target={props.dialogTarget}
                    onSaved={props.onSaved}
                    onClose={props.onCloseDialog}
                />
            )}
        </section>
    );
}
