import { Button, ErrorAlert, LoadingOverlay, Select } from '@/components';
import { type ChangeEvent } from 'react';
import { HiOutlineLink, HiOutlinePlus } from 'react-icons/hi2';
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

/**
 * 作品詳細の関係タブ（関係の一覧・人物での絞り込み・追加と、行ごとの操作。削除済みの関係は末尾に薄く表示する）
 */
export function WorkRelations(props: PropsType) {

    return (
        <section>
            {props.isLoading && <LoadingOverlay />}
            {/* 絞り込みと追加（関係が多くてもスクロールせずに使えるよう、一覧の上に置く） */}
            <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                    <label htmlFor="work-relations-filter" className="shrink-0 text-base text-ink-sub">
                        人物で絞り込み
                    </label>
                    <Select
                        id="work-relations-filter"
                        className="h-10 min-w-0 max-w-56 rounded-lg px-3 text-base sm:w-56 sm:h-12"
                        options={props.filterOptions}
                        value={props.filterCharacterId}
                        onChange={props.onChangeFilter}
                    />
                </div>
                <Button variant="secondary" onClick={props.onClickAddRelation} className={ADD_BUTTON_CLASS}>
                    <HiOutlinePlus strokeWidth={2.5} className="size-3.5 sm:size-4" aria-hidden="true" />
                    関係を追加
                </Button>
            </div>
            {props.errMessage && (
                <ErrorAlert className="mb-4">
                    <p>{props.errMessage}</p>
                </ErrorAlert>
            )}
            {props.relations.length > 0 ? (
                <ul className="divide-y divide-line rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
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
