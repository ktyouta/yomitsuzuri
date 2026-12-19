import type { Meta, StoryObj } from '@storybook/react';
import { WorkRelations } from './work-relations';

const meta: Meta<typeof WorkRelations> = {
    title: 'features/book/work-relations',
    component: WorkRelations,
    decorators: [(Story) => <div className="bg-canvas p-6"><Story /></div>],
    args: {
        relations: [
            { id: 'r1', characterId: 'c1', characterName: '山田 太郎', targetCharacterId: 'c2', targetCharacterName: '佐藤 花子', relationName: '兄', isDeleted: false },
            { id: 'r2', characterId: 'c3', characterName: '鈴木 一郎', targetCharacterId: 'c1', targetCharacterName: '山田 太郎', relationName: '上司', isDeleted: false },
            { id: 'r3', characterId: 'c2', characterName: '佐藤 花子', targetCharacterId: 'c3', targetCharacterName: '鈴木 一郎', relationName: '幼なじみ', isDeleted: true },
        ],
        hasRelations: true,
        filterCharacterId: '',
        filterOptions: [
            { value: '', label: 'すべての人物' },
            { value: 'c1', label: '山田 太郎' },
            { value: 'c2', label: '佐藤 花子' },
            { value: 'c3', label: '鈴木 一郎' },
        ],
        onChangeFilter: () => undefined,
        errMessage: '',
        isLoading: false,
        openedMenuRelationId: null,
        onOpenMenu: () => undefined,
        onCloseMenu: () => undefined,
        onClickAddRelation: () => undefined,
        onClickGraph: () => undefined,
        onClickEdit: () => undefined,
        onClickDelete: () => undefined,
        onClickRestore: () => undefined,
        onClickHardDelete: () => undefined,
        confirmKind: null,
        onCancelConfirm: () => undefined,
        onConfirm: () => undefined,
        workId: 'w1',
        dialogTarget: null,
        onSaved: () => undefined,
        onCloseDialog: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof WorkRelations>;

export const Default: Story = {};

// 関係が0件
export const Empty: Story = {
    args: {
        relations: [],
        hasRelations: false,
    },
};

// 絞り込みで0件
export const FilteredEmpty: Story = {
    args: {
        relations: [],
        filterCharacterId: 'c1',
    },
};

// 削除済みの関係のメニューを開いている
export const DeletedRelationMenuOpen: Story = {
    args: {
        openedMenuRelationId: 'r3',
    },
};

// 完全削除の確認ダイアログを開いている
export const HardDeleteDialogOpen: Story = {
    args: {
        confirmKind: 'hardDelete',
    },
};

// 人物が削除されていて復元できなかった
export const WithError: Story = {
    args: {
        errMessage: '人物または相手が削除されているため復元できません。先に登場人物を復元してください。',
    },
};
