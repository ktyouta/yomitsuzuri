import type { Meta, StoryObj } from '@storybook/react';
import { EventDetail } from './event-detail';

const meta: Meta<typeof EventDetail> = {
    title: 'features/book/event-detail',
    component: EventDetail,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-screen bg-canvas"><Story /></div>
        ),
    ],
    args: {
        workTitle: '夜の訪問者',
        updatedAt: '2026/12/16',
        isDeleted: false,
        occurredTiming: '3日目の夜',
        content: '屋敷の主人が書斎で倒れているのが見つかる。\n扉には内側から鍵がかかっていた。',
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
type Story = StoryObj<typeof EventDetail>;

export const Default: Story = {};

// 発生タイミングが未入力
export const EmptyOccurredTiming: Story = {
    args: {
        occurredTiming: '―',
    },
};

export const Deleted: Story = {
    args: {
        isDeleted: true,
    },
};

export const LongText: Story = {
    args: {
        workTitle: '夜の訪問者と七つの扉をめぐる長い長い物語の最終章',
        occurredTiming: '晩餐会が終わり、客人たちがそれぞれの部屋へ戻った後の深夜',
        content: '屋敷の主人が書斎で倒れているのが見つかる。\n扉には内側から鍵がかかっていた。'.repeat(10),
    },
};

// 削除・復元・完全削除に失敗した
export const WithError: Story = {
    args: {
        errMessage: '出来事が見つかりませんでした。',
    },
};

export const DeleteDialogOpen: Story = {
    args: {
        isDeleteDialogOpen: true,
    },
};

export const HardDeleteDialogOpen: Story = {
    args: {
        isDeleted: true,
        isHardDeleteDialogOpen: true,
    },
};

export const RestoreDialogOpen: Story = {
    args: {
        isDeleted: true,
        isRestoreDialogOpen: true,
    },
};
