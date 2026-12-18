// ゴミ箱一覧の URL のクエリパラメータ名（API のクエリパラメータ名と同じ）
export const TRASH_QUERY_KEY = {
    KEYWORD: 'keyword',
    CREATED_AT_FROM: 'createdAtFrom',
    CREATED_AT_TO: 'createdAtTo',
    UPDATED_AT_FROM: 'updatedAtFrom',
    UPDATED_AT_TO: 'updatedAtTo',
    TAGS: 'tags',
    SORT: 'sort',
    PAGE: 'page',
} as const;
