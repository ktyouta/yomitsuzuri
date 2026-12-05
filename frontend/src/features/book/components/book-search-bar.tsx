import { Button, DatePicker, TagChip, Textbox } from "@/components";
import { cn } from "@/utils/cn";
import {
    HiOutlineAdjustmentsHorizontal,
    HiOutlineArrowsUpDown,
    HiOutlineChevronDown,
    HiOutlineMagnifyingGlass,
    HiOutlineTag,
} from "react-icons/hi2";
import { BOOK_SORT_OPTIONS, type BookSortType, DEFAULT_BOOK_SORT } from "../constants/book-sort-options";
import { type BookSearchDateField, type BookSearchFilter } from "../types/book-search-filter";

type PropsType = {
    searchCondition: BookSearchFilter;
    onChangeKeyword: (keyword: string) => void;
    onChangeDate: (field: BookSearchDateField, date: string | null) => void;
    onSearch: () => void;
    onKeywordKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
    sort: BookSortType;
    onChangeSort: (sort: BookSortType) => void;
    isSortPanelOpen: boolean;
    onToggleSortPanel: () => void;
    isFilterPanelOpen: boolean;
    onToggleFilterPanel: () => void;
    onOpenTagFilterDialog: () => void;
};

// 並び替えのボタンの大きさと文字（選択できるタグより大きくする。踏襲元に合わせた値）
const SORT_BUTTON_CLASS = "h-[38px] justify-center px-2 text-sm sm:h-[42px] sm:px-4 sm:text-base sm:font-semibold";
// 絞り込みの日付欄の見た目（検索の入力欄に合わせる）
const DATE_PICKER_CLASS = "h-12 rounded-md px-3.5";
// 絞り込みの項目名
const FILTER_LABEL_CLASS = "text-xs font-semibold text-accent sm:text-[15px]";

/**
 * 書籍一覧の検索の行（キーワード・並び替え・絞り込み）
 * 並び替え・絞り込みのパネルは、検索の行の下に開く。640px 未満では、並び替え・絞り込みのボタンをアイコンだけにする
 */
export function BookSearchBar(props: PropsType) {

    const { searchCondition, sort, isSortPanelOpen, isFilterPanelOpen } = props;

    // 既定以外の並び順を選んでいるか
    const isSortChanged = sort !== DEFAULT_BOOK_SORT;
    // 指定している絞り込みの項目数（登録日・更新日・タグ）
    const activeFilterCount = [
        searchCondition.createdAtFrom !== null || searchCondition.createdAtTo !== null,
        searchCondition.updatedAtFrom !== null || searchCondition.updatedAtTo !== null,
        searchCondition.tags.length > 0,
    ].filter(Boolean).length;

    return (
        <div className="mb-8">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                {/* キーワード */}
                <div className="relative sm:flex-[1_1_260px]">
                    <HiOutlineMagnifyingGlass
                        className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-sub"
                        aria-hidden="true"
                    />
                    <Textbox
                        value={searchCondition.keyword}
                        onChange={(e) => props.onChangeKeyword(e.target.value)}
                        onKeyDown={props.onKeywordKeyDown}
                        placeholder="キーワードで検索"
                        aria-label="キーワード"
                        className="h-12 w-full rounded-md pl-[42px] pr-3.5"
                    />
                </div>

                <div className="flex gap-2.5">
                    {/* 並び替え（640px 未満はアイコンだけ） */}
                    <Button
                        variant="secondary"
                        onClick={props.onToggleSortPanel}
                        aria-expanded={isSortPanelOpen}
                        aria-label="並び替え"
                        className="relative size-10 px-0 sm:hidden"
                    >
                        <HiOutlineArrowsUpDown className="size-4" />
                        {isSortChanged && <ChangedDot />}
                    </Button>
                    <Button
                        variant="secondary"
                        onClick={props.onToggleSortPanel}
                        aria-expanded={isSortPanelOpen}
                        className="relative hidden sm:inline-flex"
                    >
                        並び替え
                        <HiOutlineChevronDown className={cn("size-3.5 transition-transform", isSortPanelOpen && "rotate-180")} />
                        {isSortChanged && <ChangedDot />}
                    </Button>

                    {/* 絞り込み（640px 未満はアイコンだけ） */}
                    <Button
                        variant="secondary"
                        onClick={props.onToggleFilterPanel}
                        aria-expanded={isFilterPanelOpen}
                        aria-label="絞り込み"
                        className="relative size-10 px-0 sm:hidden"
                    >
                        <HiOutlineAdjustmentsHorizontal className="size-4" />
                        {activeFilterCount > 0 && <CountBadge count={activeFilterCount} />}
                    </Button>
                    <Button
                        variant="secondary"
                        onClick={props.onToggleFilterPanel}
                        aria-expanded={isFilterPanelOpen}
                        className="relative hidden sm:inline-flex"
                    >
                        絞り込み
                        <HiOutlineChevronDown className={cn("size-3.5 transition-transform", isFilterPanelOpen && "rotate-180")} />
                        {activeFilterCount > 0 && <CountBadge count={activeFilterCount} />}
                    </Button>

                    <Button
                        variant="primary"
                        onClick={props.onSearch}
                        className="h-10 sm:h-12"
                    >
                        検索
                    </Button>
                </div>
            </div>

            {/* 並び替えのパネル（選んだ時点で反映する） */}
            {isSortPanelOpen && (
                <div className="mt-6 grid grid-cols-3 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap">
                    {BOOK_SORT_OPTIONS.map((option) => (
                        <TagChip
                            key={option.value}
                            label={option.label}
                            isSelected={sort === option.value}
                            onClick={() => props.onChangeSort(option.value)}
                            className={SORT_BUTTON_CLASS}
                        />
                    ))}
                </div>
            )}

            {/* 絞り込みのパネル（検索したときに反映する。640px 未満は項目名の下に入力欄を置く） */}
            {isFilterPanelOpen && (
                <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:grid sm:grid-cols-[max-content_1fr] sm:items-center sm:gap-x-5">
                    <span className={FILTER_LABEL_CLASS}>登録日</span>
                    <div className="flex items-center gap-2">
                        <DatePicker
                            value={searchCondition.createdAtFrom}
                            onChange={(date) => props.onChangeDate('createdAtFrom', date)}
                            placeholder="開始日"
                            className={DATE_PICKER_CLASS}
                        />
                        <span className="shrink-0 text-ink-sub">〜</span>
                        <DatePicker
                            value={searchCondition.createdAtTo}
                            onChange={(date) => props.onChangeDate('createdAtTo', date)}
                            placeholder="終了日"
                            className={DATE_PICKER_CLASS}
                        />
                    </div>

                    <span className={FILTER_LABEL_CLASS}>更新日</span>
                    <div className="flex items-center gap-2">
                        <DatePicker
                            value={searchCondition.updatedAtFrom}
                            onChange={(date) => props.onChangeDate('updatedAtFrom', date)}
                            placeholder="開始日"
                            className={DATE_PICKER_CLASS}
                        />
                        <span className="shrink-0 text-ink-sub">〜</span>
                        <DatePicker
                            value={searchCondition.updatedAtTo}
                            onChange={(date) => props.onChangeDate('updatedAtTo', date)}
                            placeholder="終了日"
                            className={DATE_PICKER_CLASS}
                        />
                    </div>

                    <span className={FILTER_LABEL_CLASS}>タグ</span>
                    <div>
                        <Button
                            variant={searchCondition.tags.length > 0 ? "primary" : "secondary"}
                            onClick={props.onOpenTagFilterDialog}
                        >
                            <HiOutlineTag className="size-4" />
                            タグを選ぶ
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * 既定以外の並び順を選んでいることを示す点
 */
function ChangedDot() {
    return (
        <span className="absolute -right-1.5 -top-1.5 size-3.5 rounded-full bg-accent-surface" aria-hidden="true" />
    );
}

type CountBadgePropsType = {
    count: number;
};

/**
 * 指定している絞り込みの項目数
 */
function CountBadge(props: CountBadgePropsType) {
    return (
        <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-accent-surface text-[11px] font-bold text-white">
            {props.count}
        </span>
    );
}
