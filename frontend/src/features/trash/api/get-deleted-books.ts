import { rpc } from '@/lib/rpc-client';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';
import { deletedBookKeys } from './query-key';

const endpoint = rpc.api.v1['deleted-books'].$get;

// ゴミ箱一覧取得 API のクエリパラメータ（検索条件・並び順・ページ）
export type DeletedBookListQueryType = InferRequestType<typeof endpoint>['query'];
// ゴミ箱一覧の1件分
export type DeletedBookListItemType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

/**
 * ゴミ箱の書籍の一覧を取得する（Suspense 対応。取得中は呼び出し元で中断される）
 * @param query 検索条件・並び順・ページ
 * @returns ゴミ箱一覧のクエリ
 */
export function useDeletedBooks(query: DeletedBookListQueryType) {
    return useSuspenseQuery({
        queryKey: deletedBookKeys.list(query),
        queryFn: async () => {
            const res = await endpoint({ query });
            if (!res.ok) {
                throw new Error('ゴミ箱の書籍の取得に失敗しました');
            }
            return res.json();
        },
    });
}
