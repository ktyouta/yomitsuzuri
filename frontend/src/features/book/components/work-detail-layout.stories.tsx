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
        isDeleted: false,
        onBack: () => undefined,
        onStartEdit: () => undefined,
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

// 削除済みの作品（タブを出さず、概要だけを表示する）
export const Deleted: Story = {
    args: {
        isDeleted: true,
    },
};

// メモが未設定
export const EmptyMemo: Story = {
    args: {
        children: <WorkOverview memo="" />,
    },
};
