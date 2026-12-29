import { rpc } from '@/lib/rpc-client';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';
import { contentCopySourceKeys } from './query-key';

const endpoint = rpc.api.v1.works[':workId']['content-copy-sources'].$get;

// コピー元の作品一覧取得 API のクエリパラメータ（検索条件・ページ）
export type ContentCopySourceListQueryType = InferRequestType<typeof endpoint>['query'];
// コピー元の作品一覧の1件分
export type ContentCopySourceListItemType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

/**
 * コピー元に選べる作品の一覧を取得する（更新日の新しい順。コピー先の作品・削除済みの作品は含まない）
 * 検索・ページの切り替えの間も入力欄と前の一覧を表示し続けるため、Suspense を使わずに取得する
 * @param workId コピー先の作品 ID
 * @param query 検索条件・ページ
 * @returns コピー元の作品一覧のクエリ
 */
export function useContentCopySourcesQuery(workId: string, query: ContentCopySourceListQueryType) {
    return useQuery({
        queryKey: contentCopySourceKeys.list(workId, query),
        queryFn: async () => {
            const res = await endpoint({ param: { workId }, query });
            if (!res.ok) {
                throw new Error('コピー元の作品一覧の取得に失敗しました');
            }
            return res.json();
        },
        placeholderData: keepPreviousData,
    });
}
