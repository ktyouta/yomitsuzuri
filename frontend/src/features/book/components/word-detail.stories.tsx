import type { Meta, StoryObj } from '@storybook/react';
import { WordDetail } from './word-detail';

const meta: Meta<typeof WordDetail> = {
    title: 'features/book/word-detail',
    component: WordDetail,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-screen bg-canvas"><Story /></div>
        ),
    ],
    args: {
        text: '赤い封筒',
        workTitle: '夜の訪問者',
        updatedAt: '2026/12/14',
        isDeleted: false,
        page: '42',
        memo: '犯人の手がかり？\n2章の封筒と同じものかもしれない。',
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
    },
};

export default meta;
type Story = StoryObj<typeof WordDetail>;

export const Default: Story = {};

export const EmptyValues: Story = {
    args: {
        page: '―',
        memo: '―',
    },
};

export const Deleted: Story = {
    args: {
        isDeleted: true,
    },
};

export const LongText: Story = {
    args: {
        text: '書斎の机の引き出しの奥にしまわれていた、差出人の名前がない赤い封筒',
        workTitle: '夜の訪問者と七つの扉をめぐる長い長い物語の最終章',
        memo: '犯人の手がかり？\n2章の封筒と同じものかもしれない。'.repeat(8),
    },
};

// 操作に失敗した
export const WithError: Story = {
    args: {
        errMessage: '気になるワードが見つかりませんでした。',
    },
};

// 削除の確認ダイアログを開いている
export const DeleteDialogOpen: Story = {
    args: {
        isDeleteDialogOpen: true,
    },
};

// 削除済みのワードの完全削除の確認ダイアログを開いている
export const HardDeleteDialogOpen: Story = {
    args: {
        isDeleted: true,
        isHardDeleteDialogOpen: true,
    },
};

// 削除済みのワードの復元の確認ダイアログを開いている
export const RestoreDialogOpen: Story = {
    args: {
        isDeleted: true,
        isRestoreDialogOpen: true,
    },
};
