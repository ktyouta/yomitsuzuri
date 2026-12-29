import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { WorkDetailLayout } from './work-detail-layout';
import { WorkOverview } from './work-overview';

const meta: Meta<typeof WorkDetailLayout> = {
    title: 'features/book/work-detail-layout',
    component: WorkDetailLayout,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [
        (Story) => (
            // 概要タブを選択中にするため、作品詳細のパスを開いた状態にする
            <MemoryRouter initialEntries={['/works/work-1']}>
                <div className="flex min-h-screen bg-canvas"><Story /></div>
            </MemoryRouter>
        ),
    ],
    args: {
        workId: 'work-1',
        title: 'どんどん橋、落ちた',
        icon: '📘',
        bookTitle: 'どんどん橋、落ちた',
        updatedAt: '2026/12/12',
        isDeleted: false,
        errMessage: '',
        isLoading: false,
        onBack: () => undefined,
        onStartEdit: () => undefined,
        isContentCopyDialogOpen: false,
        onClickContentCopy: () => undefined,
        onCloseContentCopy: () => undefined,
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
        children: <WorkOverview memo={'犯人は2章の時点で登場している気がする…\n橋が落ちた時刻を確認する。'} />,
    },
};

export default meta;
type Story = StoryObj<typeof WorkDetailLayout>;

export const Default: Story = {};

// 短編集の1作品（書籍名と作品名が異なる）
export const InCollection: Story = {
    args: {
        title: 'ぼうぼう森、燃えた',
        icon: '📗',
    },
};

// 書籍名・作品名が長く、折り返す
export const LongTitle: Story = {
    args: {
        title: '長い長い作品名のテスト：ある館で起きた連続殺人事件と、その真相に至るまでの記録',
        bookTitle: '長い長い書籍名のテスト：本格ミステリー短編傑作選・第三集（新装版）',
    },
};

// 削除済みの作品（タブを出さず、概要と、画面下部の復元・完全削除を表示する）
export const Deleted: Story = {
    args: {
        isDeleted: true,
    },
};

// 削除済みの作品の復元の確認ダイアログを開いている
export const RestoreDialogOpen: Story = {
    args: {
        isDeleted: true,
        isRestoreDialogOpen: true,
    },
};

// 削除済みの作品の完全削除の確認ダイアログを開いている
export const HardDeleteDialogOpen: Story = {
    args: {
        isDeleted: true,
        isHardDeleteDialogOpen: true,
    },
};

// 復元に失敗した（画面の表示後に作品が更新された）
export const RestoreError: Story = {
    args: {
        isDeleted: true,
        errMessage: '作品が他の画面で更新されています。最新の情報を読み込み直してください。',
    },
};

// メモが未設定
export const EmptyMemo: Story = {
    args: {
        children: <WorkOverview memo="" />,
    },
};

// 削除の確認ダイアログを開いている
export const DeleteDialogOpen: Story = {
    args: {
        isDeleteDialogOpen: true,
    },
};

// 削除に失敗した（書籍の最後の作品）
export const DeleteError: Story = {
    args: {
        errMessage: '書籍の最後の作品は削除できません。',
    },
};
