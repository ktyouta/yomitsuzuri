import type { Meta, StoryObj } from '@storybook/react';
import { WorkCharacters } from './work-characters';

const meta: Meta<typeof WorkCharacters> = {
    title: 'features/book/work-characters',
    component: WorkCharacters,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
    args: {
        characters: [
            { id: 'character-1', name: '山田 太郎', summary: '探偵 / 30代', isDeleted: false },
            { id: 'character-2', name: '佐藤 花子', summary: '依頼人', isDeleted: false },
            { id: 'character-3', name: '鈴木 一郎', summary: '刑事', isDeleted: false },
            { id: 'character-4', name: '高橋', summary: '', isDeleted: false },
            { id: 'character-5', name: '田中', summary: '執事 / 60代', isDeleted: true },
        ],
        onAddCharacter: () => undefined,
        onSelectCharacter: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof WorkCharacters>;

export const Default: Story = {};

// 人物が未登録
export const Empty: Story = {
    args: {
        characters: [],
    },
};

// 名前・補足が長く、折り返す
export const LongText: Story = {
    args: {
        characters: [
            { id: 'character-1', name: '長い長い名前のテスト：アレクサンドル・ニコラエヴィチ・ヴォルコンスキー', summary: '元貴族で現在は港町の古書店主 / 年齢不詳（見た目は40代）', isDeleted: false },
        ],
    },
};
