import { rpc } from '@/lib/rpc-client';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { readingStatusKeys } from './query-key';

const endpoint = rpc.api.v1['reading-statuses'].$get;

// 読書状況の1件分
export type ReadingStatusType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// 読書状況一覧の取得設定（取得と、先行して取得を始める処理で共有する）
export const readingStatusesQueryOptions = queryOptions({
    queryKey: readingStatusKeys.all,
    queryFn: async () => {
        const res = await endpoint();
        if (!res.ok) {
            throw new Error('読書状況一覧の取得に失敗しました');
        }
        return res.json();
    },
});

/**
 * 読書状況一覧を取得する（Suspense 対応。書籍の編集のフォームで使う）
 * @returns 読書状況一覧のクエリ
 */
export function useReadingStatuses() {
    return useSuspenseQuery(readingStatusesQueryOptions);
}
