import type { Meta, StoryObj } from '@storybook/react';
import { BookDetailView } from './book-detail-view';

const meta: Meta<typeof BookDetailView> = {
    title: 'features/book/book-detail-view',
    component: BookDetailView,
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
            { id: 'work-1', title: 'どんどん橋、落ちた', icon: '📘', isDeleted: false },
            { id: 'work-2', title: 'ぼうぼう森、燃えた', icon: '📗', isDeleted: false },
            { id: 'work-3', title: 'フェラーリは見ていた', icon: '📕', isDeleted: false },
            { id: 'work-4', title: '伊園家の崩壊', icon: '📖', isDeleted: true },
        ],
        memo: '短編集。読者への挑戦状つき。',
        tags: ['ミステリー', '短編集'],
        errMessage: '',
        isLoading: false,
        onStartEdit: () => undefined,
        onBack: () => undefined,
        onSelectWork: () => undefined,
        onAddWork: () => undefined,
        isDeleteDialogOpen: false,
        onClickDelete: () => undefined,
        onCancelDelete: () => undefined,
        onConfirmDelete: () => undefined,
        isMemoDialogOpen: false,
        onClickMemo: () => undefined,
        onCloseMemo: () => undefined,
        isTagDialogOpen: false,
        onClickTag: () => undefined,
        onCloseTag: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof BookDetailView>;

export const Default: Story = {};

// 著者が複数いて、折り返す
export const ManyAuthors: Story = {
    args: {
        authors: ['江戸川乱歩', '横溝正史', '夢野久作', '小栗虫太郎', '久生十蘭', '甲賀三郎', '大下宇陀児', '木々高太郎'],
    },
};

// 読書中以外の読書状況
export const NotReading: Story = {
    args: {
        readingStatusLabel: '読了',
        isReading: false,
    },
};

// 未設定の項目がある
export const EmptyValues: Story = {
    args: {
        authors: [],
        publishedDate: '―',
        readingStatusLabel: null,
        isReading: false,
        currentPage: '―',
        works: [{ id: 'work-1', title: 'どんどん橋、落ちた', icon: '📖', isDeleted: false }],
    },
};

// 削除の確認ダイアログを開いている
export const DeleteDialogOpen: Story = {
    args: {
        isDeleteDialogOpen: true,
    },
};

// 削除 API がエラーを返した
export const WithError: Story = {
    args: {
        errMessage: '書籍が他の画面で更新されています。最新の情報を読み込み直してください。',
    },
};
