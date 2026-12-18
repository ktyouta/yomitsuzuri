import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { type TrashSortType } from "../constants/trash-sort-options";
import { type TrashBookViewType } from "../hooks/use-trash-list";
import { type TrashSearchFilter, initialTrashSearchFilter } from "../types/trash-search-filter";
import { TrashList } from "./trash-list";

const SAMPLE_BOOKS: TrashBookViewType[] = [
    { id: "1", title: "黒死館殺人事件", icon: "🔍", readingStatusLabel: "読書中", isReading: true, workCount: 1, updatedAt: "2026/12/03" },
    { id: "2", title: "銀河鉄道の夜", icon: "🚀", readingStatusLabel: "読書中", isReading: true, workCount: 4, updatedAt: "2026/12/01" },
    { id: "3", title: "ドグラ・マグラ", icon: "🌀", readingStatusLabel: "未読", isReading: false, workCount: 1, updatedAt: "2026/11/28" },
    { id: "4", title: "江戸川乱歩傑作選", icon: "🎭", readingStatusLabel: "読了", isReading: false, workCount: 9, updatedAt: "2026/11/20" },
    { id: "5", title: "虚無への供物", icon: "📖", readingStatusLabel: null, isReading: false, workCount: 1, updatedAt: "2026/11/15" },
    { id: "6", title: "とても長い書名の本が入った場合に、カードの書名が省略されずに折り返して表示されることを確かめるための本", icon: "📚", readingStatusLabel: "未読", isReading: false, workCount: 2, updatedAt: "2026/11/02" },
];

const SAMPLE_TAGS = ["ミステリー", "短編集", "幻想", "古典", "再読したい", "海外"];

type StoryPropsType = {
    bookList: TrashBookViewType[];
    total: number;
    totalPages: number;
    emptyState: "noBooks" | "noMatch" | "outOfRange" | null;
};

/**
 * 検索条件・並び順・ページ・ダイアログを手元の状態で動かす見本
 */
function TrashListWithState(props: StoryPropsType) {
    const [searchCondition, setSearchCondition] = useState<TrashSearchFilter>(initialTrashSearchFilter);
    const [sort, setSort] = useState<TrashSortType>("updatedAtDesc");
    const [currentPage, setCurrentPage] = useState(1);
    const [isTagFilterDialogOpen, setIsTagFilterDialogOpen] = useState(false);
    const [isSortPanelOpen, setIsSortPanelOpen] = useState(false);
    const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

    return (
        <TrashList
            bookList={props.bookList}
            total={props.total}
            totalPages={props.totalPages}
            currentPage={currentPage}
            emptyState={props.emptyState}
            searchCondition={searchCondition}
            onChangeKeyword={(keyword) => setSearchCondition((prev) => ({ ...prev, keyword }))}
            onChangeDate={(field, date) => setSearchCondition((prev) => ({ ...prev, [field]: date }))}
            onSearch={() => undefined}
            onClearSearchCondition={() => undefined}
            onKeywordKeyDown={() => undefined}
            sort={sort}
            onChangeSort={setSort}
            onChangePage={setCurrentPage}
            onSelectBook={() => undefined}
            isSortPanelOpen={isSortPanelOpen}
            onToggleSortPanel={() => setIsSortPanelOpen((prev) => !prev)}
            isFilterPanelOpen={isFilterPanelOpen}
            onToggleFilterPanel={() => setIsFilterPanelOpen((prev) => !prev)}
            isShowOverlay={false}
            filterTagOptions={SAMPLE_TAGS}
            isFilterTagsLoading={false}
            isFilterTagsError={false}
            isTagFilterDialogOpen={isTagFilterDialogOpen}
            onOpenTagFilterDialog={() => setIsTagFilterDialogOpen(true)}
            onCloseTagFilterDialog={() => setIsTagFilterDialogOpen(false)}
            onToggleFilterTag={(tagName) => setSearchCondition((prev) => ({
                ...prev,
                tags: prev.tags.includes(tagName) ? prev.tags.filter((e) => e !== tagName) : [...prev.tags, tagName],
            }))}
            onClearFilterTags={() => setSearchCondition((prev) => ({ ...prev, tags: [] }))}
            tagFilterErrMessage=""
        />
    );
}

const meta: Meta<typeof TrashListWithState> = {
    title: "features/book/trash-list",
    component: TrashListWithState,
    decorators: [
        (Story) => (
            <div className="px-[clamp(12px,5.5%,80px)] py-5 sm:py-12">
                <Story />
            </div>
        ),
    ],
};

export default meta;
type Story = StoryObj<typeof TrashListWithState>;

export const Default: Story = {
    args: {
        bookList: SAMPLE_BOOKS,
        total: 6,
        totalPages: 1,
        emptyState: null,
    },
};

export const WithPagination: Story = {
    args: {
        bookList: SAMPLE_BOOKS,
        total: 95,
        totalPages: 4,
        emptyState: null,
    },
};

export const NoBooks: Story = {
    args: {
        bookList: [],
        total: 0,
        totalPages: 0,
        emptyState: "noBooks",
    },
};

export const NoMatch: Story = {
    args: {
        bookList: [],
        total: 0,
        totalPages: 0,
        emptyState: "noMatch",
    },
};

export const OutOfRange: Story = {
    args: {
        bookList: [],
        total: 31,
        totalPages: 2,
        emptyState: "outOfRange",
    },
};
