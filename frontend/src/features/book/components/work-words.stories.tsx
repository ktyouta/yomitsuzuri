import type { Meta, StoryObj } from '@storybook/react';
import { WorkWords } from './work-words';

const meta: Meta<typeof WorkWords> = {
    title: 'features/book/work-words',
    component: WorkWords,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
    args: {
        words: [
            { id: 'word-1', text: '赤い封筒', page: 42, isDeleted: false },
            { id: 'word-2', text: '時計が遅れていた', page: 88, isDeleted: false },
            { id: 'word-3', text: '黒い手袋', page: null, isDeleted: false },
            { id: 'word-4', text: '古い鍵', page: 120, isDeleted: true },
        ],
        onAddWord: () => undefined,
        onSelectWord: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof WorkWords>;

export const Default: Story = {};

// ワードが未登録
export const Empty: Story = {
    args: {
        words: [],
    },
};

// ワードが長く、折り返す
export const LongText: Story = {
    args: {
        words: [
            { id: 'word-1', text: '長い長いワードのテスト：二階の書斎の窓から見えた、庭の奥の古井戸のそばに落ちていた片方だけの赤い手袋', page: 1234, isDeleted: false },
            { id: 'word-2', text: '短い', page: null, isDeleted: false },
        ],
    },
};
