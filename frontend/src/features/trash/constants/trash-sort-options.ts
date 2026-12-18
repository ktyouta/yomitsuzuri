// ゴミ箱一覧の並び順の選択肢（値は API の sort と同じ。API の型からは推論できないため、API を変えるときは両方を直す）
export const TRASH_SORT_OPTIONS = [
    { value: 'updatedAtDesc', label: '更新日 ↓' },
    { value: 'updatedAtAsc', label: '更新日 ↑' },
    { value: 'createdAtDesc', label: '登録日 ↓' },
    { value: 'createdAtAsc', label: '登録日 ↑' },
] as const;

export type TrashSortType = (typeof TRASH_SORT_OPTIONS)[number]['value'];

// 並び順の既定（API の既定と同じ）
export const DEFAULT_TRASH_SORT: TrashSortType = 'updatedAtDesc';
