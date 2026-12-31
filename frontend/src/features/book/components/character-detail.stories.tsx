import type { Meta, StoryObj } from '@storybook/react';
import { CharacterDetail } from './character-detail';

const meta: Meta<typeof CharacterDetail> = {
    title: 'features/book/character-detail',
    component: CharacterDetail,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-screen bg-canvas"><Story /></div>
        ),
    ],
    args: {
        name: '山田 太郎',
        icon: '👨‍💼',
        workTitle: '夜の訪問者',
        updatedAt: '2026/12/12',
        isDeleted: false,
        age: '30代',
        gender: '男性',
        occupation: '探偵',
        characteristic: '左利き。\nいつも黒い傘を持っている。',
        memo: '依頼人と以前から知り合い？',
        relations: [
            { id: 'r1', characterId: 'c1', characterName: '山田 太郎', targetCharacterId: 'c2', targetCharacterName: '佐藤 花子', relationName: '兄', isDeleted: false },
            { id: 'r2', characterId: 'c3', characterName: '鈴木 一郎', targetCharacterId: 'c1', targetCharacterName: '山田 太郎', relationName: '上司', isDeleted: false },
        ],
        errMessage: '',
        isLoading: false,
        onBack: () => undefined,
        onStartEdit: () => undefined,
        isDeleteDialogOpen: false,
        onClickDelete: () => undefined,
        onCancelDelete: () => undefined,
        onConfirmDelete: () => undefined,
        isRestoreDialogOpen: false,
        onClickRestore: () => undefined,
        onCancelRestore: () => undefined,
        onConfirmRestore: () => undefined,
        isHardDeleteDialogOpen: false,
        onClickHardDelete: () => undefined,
        onCancelHardDelete: () => undefined,
        onConfirmHardDelete: () => undefined,
        relationErrMessage: '',
        isRelationLoading: false,
        openedMenuRelationId: null,
        onOpenRelationMenu: () => undefined,
        onCloseRelationMenu: () => undefined,
        onClickAddRelation: () => undefined,
        onClickEditRelation: () => undefined,
        onClickDeleteRelation: () => undefined,
        onClickRestoreRelation: () => undefined,
        onClickHardDeleteRelation: () => undefined,
        relationConfirmKind: null,
        onCancelRelationConfirm: () => undefined,
        onConfirmRelation: () => undefined,
        workId: 'w1',
        relationDialogTarget: null,
        onRelationSaved: () => undefined,
        onCloseRelationDialog: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof CharacterDetail>;

export const Default: Story = {};

// 値が未設定の項目がある
export const EmptyValues: Story = {
    args: {
        age: '―',
        gender: '―',
        occupation: '―',
        characteristic: '―',
        memo: '―',
    },
};

// 関係が0件
export const NoRelations: Story = {
    args: {
        relations: [],
    },
};

// 削除済みの人物（関係のセクションを出さない）
export const Deleted: Story = {
    args: {
        isDeleted: true,
        relations: [],
    },
};

// 人物名・作品名・関係名が長く、折り返す
export const LongName: Story = {
    args: {
        name: '長い長い人物名のテスト・アレクサンドル・ド・ラ・ロシュフコー＝リアンクール',
        workTitle: '長い長い作品名のテスト：ある館で起きた連続殺人事件と、その真相に至るまでの記録',
        relations: [
            { id: 'r1', characterId: 'c1', characterName: '長い長い人物名のテスト・アレクサンドル', targetCharacterId: 'c2', targetCharacterName: '佐藤 花子', relationName: '幼いころに生き別れた腹違いの兄', isDeleted: false },
        ],
    },
};

// 関係が残っていて削除できなかった
export const WithError: Story = {
    args: {
        errMessage: '人物関係が登録されているため、登場人物を削除できません。先に人物関係を削除してください。',
    },
};

// 削除の確認ダイアログを開いている
export const DeleteDialogOpen: Story = {
    args: {
        isDeleteDialogOpen: true,
    },
};

// 削除済みの人物の完全削除の確認ダイアログを開いている
export const HardDeleteDialogOpen: Story = {
    args: {
        isDeleted: true,
        relations: [],
        isHardDeleteDialogOpen: true,
    },
};

// 削除済みの人物の復元の確認ダイアログを開いている
export const RestoreDialogOpen: Story = {
    args: {
        isDeleted: true,
        relations: [],
        isRestoreDialogOpen: true,
    },
};

// 関係のメニューを開いている
export const RelationMenuOpen: Story = {
    args: {
        openedMenuRelationId: 'r1',
    },
};

// 関係の削除の確認ダイアログを開いている
export const RelationDeleteDialogOpen: Story = {
    args: {
        relationConfirmKind: 'delete',
    },
};

// 関係を削除できなかった
export const WithRelationError: Story = {
    args: {
        relationErrMessage: '人物関係が見つかりませんでした。',
    },
};
