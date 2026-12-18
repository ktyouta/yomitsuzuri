import { Button, DatePicker, TagChip, Textbox } from "@/components";
import { cn } from "@/utils/cn";
import {
    HiOutlineAdjustmentsHorizontal,
    HiOutlineArrowsUpDown,
    HiOutlineChevronDown,
    HiOutlineChevronUp,
    HiOutlineMagnifyingGlass,
    HiOutlineTag,
} from "react-icons/hi2";
import { TRASH_SORT_OPTIONS, type TrashSortType, DEFAULT_TRASH_SORT } from "../constants/trash-sort-options";
import { type TrashSearchDateField, type TrashSearchFilter } from "../types/trash-search-filter";

type PropsType = {
    searchCondition: TrashSearchFilter;
    onChangeKeyword: (keyword: string) => void;
    onChangeDate: (field: TrashSearchDateField, date: string | null) => void;
    onSearch: () => void;
    onClearSearchCondition: () => void;
    onKeywordKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
    sort: TrashSortType;
    onChangeSort: (sort: TrashSortType) => void;
    isSortPanelOpen: boolean;
    onToggleSortPanel: () => void;
    isFilterPanelOpen: boolean;
    onToggleFilterPanel: () => void;
    onOpenTagFilterDialog: () => void;
};

// 検索の行の文字のボタンの大きさと文字
const SEARCH_ROW_BUTTON_CLASS = "h-10 px-5 text-sm sm:h-12 sm:text-base";
// 並び替えのボタンの大きさと文字（選択できるタグより大きくする）
const SORT_BUTTON_CLASS = "h-[38px] justify-center px-2 text-sm sm:h-[42px] sm:px-4 sm:text-base";
// 絞り込みの日付欄の見た目（検索の入力欄に合わせる）
const DATE_PICKER_CLASS = "h-12 rounded-md px-3.5";
// 絞り込みの項目（640px 未満は項目名の下に入力欄を置く。640px 以上は親のグリッドに項目名・入力欄を直接並べる）
const FILTER_ITEM_CLASS = "flex flex-col gap-2 sm:contents";
// 絞り込みの項目名
const FILTER_LABEL_CLASS = "shrink-0 text-[12px] font-semibold text-accent sm:text-base";

/**
 * ゴミ箱一覧の検索の行（キーワード・並び替え・絞り込み）
 * 並び替え・絞り込みのパネルは、検索の行の下に開く。640px 未満では、並び替え・絞り込みのボタンをアイコンだけにする
 */
export function TrashSearchBar(props: PropsType) {

    const { searchCondition, sort, isSortPanelOpen, isFilterPanelOpen } = props;

    // 既定以外の並び順を選んでいるか
    const isSortChanged = sort !== DEFAULT_TRASH_SORT;
    // 指定している絞り込みの項目数（登録日・更新日・タグ）
    const activeFilterCount = [
        searchCondition.createdAtFrom !== null || searchCondition.createdAtTo !== null,
        searchCondition.updatedAtFrom !== null || searchCondition.updatedAtTo !== null,
        searchCondition.tags.length > 0,
    ].filter(Boolean).length;
    // クリアする条件がないか（キーワード・絞り込み・並び順がすべて初期状態）
    const isConditionEmpty = searchCondition.keyword === '' && activeFilterCount === 0 && !isSortChanged;

    return (
        <div className="mb-7 sm:mb-10">
            <div className="flex flex-col gap-[1.1rem] sm:flex-row sm:flex-wrap">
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
                        className="h-10 w-full rounded-md pl-[42px] pr-3.5 sm:h-12"
                    />
                </div>

                <div className="flex gap-2 sm:justify-end">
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
                        className={cn("relative hidden sm:inline-flex", SEARCH_ROW_BUTTON_CLASS)}
                    >
                        <HiOutlineArrowsUpDown className="size-4" />
                        並び替え
                        <OpenStateChevron isOpen={isSortPanelOpen} />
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
                        className={cn("relative hidden sm:inline-flex", SEARCH_ROW_BUTTON_CLASS)}
                    >
                        <HiOutlineAdjustmentsHorizontal className="size-4" />
                        絞り込み
                        <OpenStateChevron isOpen={isFilterPanelOpen} />
                        {activeFilterCount > 0 && <CountBadge count={activeFilterCount} />}
                    </Button>

                    <Button
                        variant="secondary"
                        onClick={props.onClearSearchCondition}
                        disabled={isConditionEmpty}
                        className={cn(SEARCH_ROW_BUTTON_CLASS, "sm:px-9")}
                    >
                        クリア
                    </Button>
                    <Button
                        variant="primary"
                        onClick={props.onSearch}
                        className={cn(SEARCH_ROW_BUTTON_CLASS, "sm:px-9")}
                    >
                        検索
                    </Button>
                </div>
            </div>

            {/* 並び替えのパネル（選んだ時点で反映する） */}
            {isSortPanelOpen && (
                <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:flex sm:flex-wrap">
                    {TRASH_SORT_OPTIONS.map((option) => (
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

            {/* 絞り込みのパネル（検索したときに反映する） */}
            {isFilterPanelOpen && (
                <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:grid sm:grid-cols-[max-content_1fr] sm:items-center sm:gap-x-5">
                    <div className={FILTER_ITEM_CLASS}>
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
                    </div>

                    <div className={FILTER_ITEM_CLASS}>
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
                    </div>

                    <div className={FILTER_ITEM_CLASS}>
                        <span className={FILTER_LABEL_CLASS}>タグ</span>
                        <div>
                            <Button
                                variant={searchCondition.tags.length > 0 ? "primary" : "secondary"}
                                onClick={props.onOpenTagFilterDialog}
                                className="h-auto px-4 py-2"
                            >
                                <HiOutlineTag className="size-4" />
                                タグを選ぶ
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

type OpenStateChevronPropsType = {
    isOpen: boolean;
};

/**
 * パネルの開閉を示す矢印（開いているときは上向き）
 */
function OpenStateChevron(props: OpenStateChevronPropsType) {
    return props.isOpen
        ? <HiOutlineChevronUp className="size-4" />
        : <HiOutlineChevronDown className="size-4" />;
}

/**
 * 既定以外の並び順を選んでいることを示す点
 */
function ChangedDot() {
    return (
        <span className="absolute -right-1 -top-1 size-3 rounded-full bg-accent-surface sm:-right-1.5 sm:-top-1.5 sm:size-3.5" aria-hidden="true" />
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
        <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-accent-surface text-[11px] font-bold text-white sm:-right-1.5 sm:-top-1.5">
            {props.count}
        </span>
    );
}
