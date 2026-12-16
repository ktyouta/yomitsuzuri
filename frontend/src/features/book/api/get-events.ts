import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { eventKeys } from './query-key';

const endpoint = rpc.api.v1.works[':workId'].events.$get;

// 出来事一覧の1件分
export type EventListItemType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// 作品が存在しない（他ユーザーの書籍の作品・削除済みの作品を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 作品の出来事一覧の取得設定
 * @param workId 作品 ID
 * @returns 出来事一覧の取得設定
 */
export function eventsQueryOptions(workId: string) {
    return queryOptions({
        queryKey: eventKeys.list(workId),
        queryFn: async () => {
            const res = await endpoint({ param: { workId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('出来事一覧の取得に失敗しました');
            }
            return res.json();
        },
    });
}

/**
 * 作品の出来事一覧を取得する（Suspense 対応。時系列順に並び、削除済みの出来事は末尾に並ぶ）
 * 作品が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param workId 作品 ID
 * @returns 出来事一覧のクエリ
 */
export function useEvents(workId: string) {
    return useSuspenseQuery(eventsQueryOptions(workId));
}
