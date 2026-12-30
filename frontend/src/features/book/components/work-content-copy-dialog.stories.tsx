import type { Meta, StoryObj } from '@storybook/react';
import { WorkContentCopyDialog } from './work-content-copy-dialog';

// 表示を確かめるためのコピー元の作品
const SOURCES = [
    { id: 'w1', title: '十角館の殺人', icon: '📕', bookTitle: '十角館の殺人' },
    { id: 'w2', title: 'ぼうぼう森、燃えた', icon: '📗', bookTitle: 'どんどん橋、落ちた' },
    { id: 'w3', title: '長い長い作品名のテスト：ある館で起きた連続殺人事件と、その真相に至るまでの記録', icon: '📘', bookTitle: '長い長い書籍名のテスト：本格ミステリー短編傑作選・第三集（新装版）' },
    ...Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, title: `短編 ${i + 1}`, icon: '📙', bookTitle: '短編集' })),
];

// コピー元の作品の検索（操作は何もしない）
const SOURCE_SEARCH = {
    keyword: '',
    searchedKeyword: '',
    sources: SOURCES,
    currentPage: 1,
    totalPages: 3,
    isLoading: false,
    isError: false,
    isSwitching: false,
    onChangeKeyword: () => undefined,
    onKeywordKeyDown: () => undefined,
    onSearch: () => undefined,
    onChangePage: () => undefined,
    onReload: () => undefined,
};

const meta: Meta<typeof WorkContentCopyDialog> = {
    title: 'features/book/work-content-copy-dialog',
    component: WorkContentCopyDialog,
    parameters: {
        layout: 'fullscreen',
    },
    args: {
        step: 'source',
        sourceSearch: SOURCE_SEARCH,
        onSelectSource: () => undefined,
        selectedSource: SOURCES[0],
        targetTitle: '水車館の殺人',
        selection: { character: false, characterRelation: false, event: false, word: false },
        canCopy: false,
        error: null,
        isCopying: false,
        onChangeSelection: () => undefined,
        onBackToSource: () => undefined,
        onCopy: () => undefined,
        onClose: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof WorkContentCopyDialog>;

// コピー元を選ぶ
export const Source: Story = {};

// 最初の取得中
export const SourceLoading: Story = {
    args: { sourceSearch: { ...SOURCE_SEARCH, sources: [], totalPages: 0, isLoading: true } },
};

// 検索・ページの切り替え中（前の一覧を薄く残す）
export const SourceSwitching: Story = {
    args: { sourceSearch: { ...SOURCE_SEARCH, isSwitching: true } },
};

// コピー元に選べる作品がない
export const SourceEmpty: Story = {
    args: { sourceSearch: { ...SOURCE_SEARCH, sources: [], totalPages: 0 } },
};

// 検索条件に合う作品がない
export const SourceNoMatch: Story = {
    args: { sourceSearch: { ...SOURCE_SEARCH, keyword: 'あああ', searchedKeyword: 'あああ', sources: [], totalPages: 0 } },
};

// 一覧の取得に失敗した
export const SourceError: Story = {
    args: { sourceSearch: { ...SOURCE_SEARCH, sources: [], totalPages: 0, isError: true } },
};

// コピーする内容を選ぶ（何も選んでいない）
export const Content: Story = {
    args: { step: 'content' },
};

// コピーする内容を選んだ（人物関係を選べる）
export const ContentSelected: Story = {
    args: {
        step: 'content',
        selection: { character: true, characterRelation: true, event: false, word: true },
        canCopy: true,
    },
};

// コピーの実行中（操作できない）
export const ContentCopying: Story = {
    args: { ...ContentSelected.args, isCopying: true },
};

// コピーに失敗した
export const ContentError: Story = {
    args: { ...ContentSelected.args, error: { message: 'コピー元の作品が見つかりませんでした。', violations: [] } },
};

// コピーに失敗した（入力エラーの明細あり）
export const ContentErrorWithViolations: Story = {
    args: {
        ...ContentSelected.args,
        error: { message: '入力エラー', violations: [{ field: 'sourceWorkId', message: 'コピー元には別の作品を指定してください。' }] },
    },
};
