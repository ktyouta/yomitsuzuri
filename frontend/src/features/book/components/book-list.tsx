import { Button, LoadingOverlay, Pagination, ScrollToTopButton } from "@/components";
import { HiOutlineBookOpen } from "react-icons/hi2";
import { type BookSortType } from "../constants/book-sort-options";
import { type BookListEmptyStateType, type BookViewType } from "../hooks/use-book-list";
import { type BookSearchDateField, type BookSearchFilter, MAX_FILTER_TAG_COUNT } from "../types/book-search-filter";
import { BookCard } from "./book-card";
import { BookSearchBar } from "./book-search-bar";
import { TagFilterDialog } from "./tag-filter-dialog";

type PropsType = {
    bookList: BookViewType[];
    total: number;
    totalPages: number;
    currentPage: number;
    emptyState: BookListEmptyStateType | null;
    searchCondition: BookSearchFilter;
    onChangeKeyword: (keyword: string) => void;
    onChangeDate: (field: BookSearchDateField, date: string | null) => void;
    onSearch: () => void;
    onClearSearchCondition: () => void;
    onKeywordKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
    sort: BookSortType;
    onChangeSort: (sort: BookSortType) => void;
    onChangePage: (page: number) => void;
    onSelectBook: (bookId: string) => void;
    isSortPanelOpen: boolean;
    onToggleSortPanel: () => void;
    isFilterPanelOpen: boolean;
    onToggleFilterPanel: () => void;
    isShowOverlay: boolean;
    filterTagOptions: string[];
    isFilterTagsLoading: boolean;
    isFilterTagsError: boolean;
    isTagFilterDialogOpen: boolean;
    onOpenTagFilterDialog: () => void;
    onCloseTagFilterDialog: () => void;
    onToggleFilterTag: (tagName: string) => void;
    onClearFilterTags: () => void;
    tagFilterErrMessage: string;
};

// 一覧が0件のときのメッセージ
const EMPTY_MESSAGES: Record<BookListEmptyStateType, string> = {
    noBooks: "書籍が存在しません",
    noMatch: "条件に合う書籍がありません",
    outOfRange: "このページには書籍がありません",
};

/**
 * 書籍一覧（表示だけ）
 */
export function BookList(props: PropsType) {

    return (
        <div className="relative w-full flex-1 px-3 py-5 sm:px-6 sm:py-12 lg:px-20">
            {props.isShowOverlay && <LoadingOverlay />}

            <BookSearchBar
                searchCondition={props.searchCondition}
                onChangeKeyword={props.onChangeKeyword}
                onChangeDate={props.onChangeDate}
                onSearch={props.onSearch}
                onClearSearchCondition={props.onClearSearchCondition}
                onKeywordKeyDown={props.onKeywordKeyDown}
                sort={props.sort}
                onChangeSort={props.onChangeSort}
                isSortPanelOpen={props.isSortPanelOpen}
                onToggleSortPanel={props.onToggleSortPanel}
                isFilterPanelOpen={props.isFilterPanelOpen}
                onToggleFilterPanel={props.onToggleFilterPanel}
                onOpenTagFilterDialog={props.onOpenTagFilterDialog}
            />

            {props.emptyState !== null ? (
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                    <HiOutlineBookOpen className="size-10 text-accent sm:size-16" aria-hidden="true" />
                    <p className="text-base font-bold text-ink sm:text-xl">
                        {EMPTY_MESSAGES[props.emptyState]}
                    </p>
                    {props.emptyState === "outOfRange" && (
                        <Button
                            variant="secondary"
                            onClick={() => props.onChangePage(1)}
                            className="mt-2"
                        >
                            1ページ目へ
                        </Button>
                    )}
                </div>
            ) : (
                <>
                    <p className="mb-2 text-right text-[12px] font-medium text-ink-sub sm:text-base">
                        全 {props.total} 件
                    </p>
                    {/* 横の間（gap-x-8）は列の定義（grid-cols-books の 4rem）と連動するため変えない */}
                    <div className="grid grid-cols-books-compact gap-x-8 gap-y-6 sm:gap-y-10 xl:grid-cols-books">
                        {props.bookList.map((book) => (
                            <BookCard
                                key={book.id}
                                id={book.id}
                                title={book.title}
                                icon={book.icon}
                                readingStatusLabel={book.readingStatusLabel}
                                isReading={book.isReading}
                                workCount={book.workCount}
                                updatedAt={book.updatedAt}
                                onSelect={props.onSelectBook}
                            />
                        ))}
                    </div>
                    {props.totalPages > 1 && (
                        <Pagination
                            currentPage={props.currentPage}
                            totalPages={props.totalPages}
                            onPageChange={props.onChangePage}
                        />
                    )}
                </>
            )}

            <ScrollToTopButton />
            <TagFilterDialog
                isOpen={props.isTagFilterDialogOpen}
                onClose={props.onCloseTagFilterDialog}
                isLoading={props.isFilterTagsLoading}
                isError={props.isFilterTagsError}
                candidateTags={props.filterTagOptions}
                selectedTags={props.searchCondition.tags}
                maxTagCount={MAX_FILTER_TAG_COUNT}
                onToggleTag={props.onToggleFilterTag}
                onClear={props.onClearFilterTags}
                errMessage={props.tagFilterErrMessage}
            />
        </div>
    );
}
