import { rpc } from '@/lib/rpc-client';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { deletedBookTagKeys } from '@/app/api/query-key';

const endpoint = rpc.api.v1['deleted-book-tags'].$get;

// 絞り込みの候補にするタグ（ゴミ箱の書籍のタグ）の一覧の取得設定（取得と、先行して取得を始める処理で共有する）
export const deletedBookTagsQueryOptions = queryOptions({
    queryKey: deletedBookTagKeys.lists(),
    queryFn: async () => {
        const res = await endpoint();
        if (!res.ok) {
            throw new Error('タグの取得に失敗しました');
        }
        return res.json();
    },
});

/**
 * 絞り込みの候補にするタグ（ゴミ箱の書籍のタグ）の一覧を取得する
 * ゴミ箱一覧の表示を待たせないため、Suspense を使わずに取得する
 * @returns タグ一覧のクエリ
 */
export function useDeletedBookTags() {
    return useQuery(deletedBookTagsQueryOptions);
}
