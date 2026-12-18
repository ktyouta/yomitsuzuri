import { deletedBookKeys as sharedDeletedBookKeys } from '@/app/api/query-key';
import type { DeletedBookListQueryType } from './get-deleted-books';

// ゴミ箱の書籍の一覧・詳細取得用のキー（検索条件ごとの一覧のキーは、ゴミ箱一覧 API の型を使うため、この機能の中に置く）
export const deletedBookKeys = {
    ...sharedDeletedBookKeys,
    list: (query: DeletedBookListQueryType) => [...sharedDeletedBookKeys.lists(), query] as const,
};
