// 絞り込みに指定できるタグの上限（API の上限と同じ）
export const MAX_TRASH_FILTER_TAG_COUNT = 20;

// ゴミ箱一覧の検索条件（入力中の値。日付は利用者の時間の yyyy-MM-dd）
export type TrashSearchFilter = {
    keyword: string;
    createdAtFrom: string | null;
    createdAtTo: string | null;
    updatedAtFrom: string | null;
    updatedAtTo: string | null;
    tags: string[];
};

// 絞り込みの日付の項目
export type TrashSearchDateField = 'createdAtFrom' | 'createdAtTo' | 'updatedAtFrom' | 'updatedAtTo';

export const initialTrashSearchFilter: TrashSearchFilter = {
    keyword: '',
    createdAtFrom: null,
    createdAtTo: null,
    updatedAtFrom: null,
    updatedAtTo: null,
    tags: [],
};
