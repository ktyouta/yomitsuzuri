import { rpc } from '@/lib/rpc-client';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';
import { bookKeys } from './query-key';

const endpoint = rpc.api.v1.books.$get;

// 書籍一覧取得 API のクエリパラメータ（検索条件・並び順・ページ）
export type BookListQueryType = InferRequestType<typeof endpoint>['query'];
// 書籍一覧の1件分
export type BookListItemType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

/**
 * 書籍一覧を取得する（Suspense 対応。取得中は呼び出し元で中断される）
 * @param query 検索条件・並び順・ページ
 * @returns 書籍一覧のクエリ
 */
export function useBooks(query: BookListQueryType) {
    return useSuspenseQuery({
        queryKey: bookKeys.list(query),
        queryFn: async () => {
            const res = await endpoint({ query });
            if (!res.ok) {
                throw new Error('書籍一覧の取得に失敗しました');
            }
            return res.json();
        },
    });
}
