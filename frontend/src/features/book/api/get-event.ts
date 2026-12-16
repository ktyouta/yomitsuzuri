import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { eventKeys } from './query-key';

const endpoint = rpc.api.v1.events[':eventId'].$get;

// 出来事詳細
export type EventDetailType = InferResponseType<typeof endpoint, 200>['data'];

// 出来事が存在しない（他ユーザーの書籍の出来事・削除済みの作品または書籍の出来事を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 出来事詳細を取得する（Suspense 対応。削除済みの出来事も返る）
 * 出来事が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param eventId 出来事 ID
 * @returns 出来事詳細のクエリ
 */
export function useEvent(eventId: string) {
    return useSuspenseQuery({
        queryKey: eventKeys.detail(eventId),
        queryFn: async () => {
            const res = await endpoint({ param: { eventId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('出来事の取得に失敗しました');
            }
            return res.json();
        },
    });
}
