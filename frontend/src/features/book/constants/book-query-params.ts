// 書籍一覧の URL のクエリパラメータ名（API のクエリパラメータ名と同じ）
export const BOOK_QUERY_KEY = {
    KEYWORD: 'keyword',
    CREATED_AT_FROM: 'createdAtFrom',
    CREATED_AT_TO: 'createdAtTo',
    UPDATED_AT_FROM: 'updatedAtFrom',
    UPDATED_AT_TO: 'updatedAtTo',
    TAGS: 'tags',
    SORT: 'sort',
    PAGE: 'page',
} as const;

// タグ名の区切り文字（API と同じ。タグ名にはカンマを使えない）
export const TAG_NAME_SEPARATOR = ',';
