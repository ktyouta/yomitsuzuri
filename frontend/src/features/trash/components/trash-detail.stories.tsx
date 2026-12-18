import type { Meta, StoryObj } from '@storybook/react';
import { TrashDetail } from './trash-detail';

const meta: Meta<typeof TrashDetail> = {
    title: 'features/book/trash-detail',
    component: TrashDetail,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas"><Story /></div>],
    args: {
        title: 'どんどん橋、落ちた',
        icon: '📘',
        authors: ['綾辻行人'],
        publishedDate: '1999年10月',
        readingStatusLabel: '読書中',
        isReading: true,
        currentPage: '120ページ',
        updatedAt: '2026/12/07',
        works: [
            { id: 'work-1', title: 'どんどん橋、落ちた', icon: '📘' },
            { id: 'work-2', title: 'ぼうぼう森、燃えた', icon: '📗' },
            { id: 'work-3', title: 'フェラーリは見ていた', icon: '📕' },
        ],
        memo: '短編集。読者への挑戦状つき。',
        tags: ['ミステリー', '短編集'],
        errMessage: '',
        isLoading: false,
        onBack: () => undefined,
        isRestoreDialogOpen: false,
        onClickRestore: () => undefined,
        onCancelRestore: () => undefined,
        onConfirmRestore: () => undefined,
        isHardDeleteDialogOpen: false,
        onClickHardDelete: () => undefined,
        onCancelHardDelete: () => undefined,
        onConfirmHardDelete: () => undefined,
        isMemoDialogOpen: false,
        onClickMemo: () => undefined,
        onCloseMemo: () => undefined,
        isTagDialogOpen: false,
        onClickTag: () => undefined,
        onCloseTag: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof TrashDetail>;

export const Default: Story = {};

// 未設定の項目がある
export const EmptyValues: Story = {
    args: {
        authors: [],
        publishedDate: '―',
        readingStatusLabel: null,
        isReading: false,
        currentPage: '―',
        works: [{ id: 'work-1', title: 'どんどん橋、落ちた', icon: '📖' }],
    },
};

// 復元・完全削除に失敗した
export const WithError: Story = {
    args: {
        errMessage: '書籍がすでに更新されています。画面を開き直してください。',
    },
};

// 復元の確認ダイアログを開いている
export const RestoreDialogOpen: Story = {
    args: {
        isRestoreDialogOpen: true,
    },
};

// 完全削除の確認ダイアログを開いている
export const HardDeleteDialogOpen: Story = {
    args: {
        isHardDeleteDialogOpen: true,
    },
};
