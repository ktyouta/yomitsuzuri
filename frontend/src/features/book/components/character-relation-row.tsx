import { ActionMenu, type ActionMenuItemType } from '@/components';
import { cn } from '@/utils/cn';
import { type CharacterRelationViewType } from '../hooks/use-character-relation-actions';

type PropsType = {
    relation: CharacterRelationViewType;
    isMenuOpen: boolean;
    onOpenMenu: (relationId: string) => void;
    onCloseMenu: () => void;
    onEdit: (relation: CharacterRelationViewType) => void;
    onDelete: (relationId: string) => void;
    onRestore: (relationId: string) => void;
    onHardDelete: (relationId: string) => void;
};

/**
 * 関係の1件のカード（「山田 は 佐藤 の 兄」の文の形と、行末の操作のメニュー。人物詳細と関係タブで使い、関係ごとにカードを分けて並べる）
 * 文の形にすると、どちらの人物の画面でも同じ文で読めるため、逆向きの関係名がいらない
 * 削除済みの関係は薄く表示し、メニューは復元・完全削除にする
 */
export function CharacterRelationRow(props: PropsType) {

    const { relation } = props;
    // メニューの項目（削除済みの関係は編集できないため、復元・完全削除だけにする）
    const menuItems: ActionMenuItemType[] = relation.isDeleted
        ? [
            { label: '復元', onClick: () => props.onRestore(relation.id) },
            { label: '完全に削除', onClick: () => props.onHardDelete(relation.id), isDanger: true },
        ]
        : [
            { label: '編集', onClick: () => props.onEdit(relation) },
            { label: '削除', onClick: () => props.onDelete(relation.id), isDanger: true },
        ];

    return (
        <li className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-1 lg:py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:px-5">
            <p className={cn("min-w-0 break-words py-1 text-sm text-ink-sub sm:text-[17px]", relation.isDeleted && "opacity-50")}>
                <span className="font-semibold text-ink">{relation.characterName}</span>
                {' は '}
                <span className="font-semibold text-ink">{relation.targetCharacterName}</span>
                {' の '}
                <span className="font-semibold text-accent">{relation.relationName}</span>
            </p>
            <div className="flex shrink-0 items-center gap-2">
                {relation.isDeleted && (
                    <span className="rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                        削除済み
                    </span>
                )}
                <ActionMenu
                    isOpen={props.isMenuOpen}
                    onOpen={() => props.onOpenMenu(relation.id)}
                    onClose={props.onCloseMenu}
                    items={menuItems}
                    ariaLabel={`「${relation.characterName} は ${relation.targetCharacterName} の ${relation.relationName}」の操作`}
                />
            </div>
        </li>
    );
}
