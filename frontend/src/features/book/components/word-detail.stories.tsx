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
        onBack: () => undefined,
        onStartEdit: () => undefined,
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
