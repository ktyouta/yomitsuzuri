import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { workKeys } from './query-key';

const endpoint = rpc.api.v1.works[':workId'].$get;

// 作品詳細
export type WorkDetailType = InferResponseType<typeof endpoint, 200>['data'];

// 作品が存在しない（他ユーザーの書籍の作品・削除済みの書籍の作品を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 作品詳細を取得する（Suspense 対応。作品詳細の共通レイアウトと各タブで使う）
 * 作品が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param workId 作品 ID
 * @returns 作品詳細のクエリ
 */
export function useWork(workId: string) {
    return useSuspenseQuery({
        queryKey: workKeys.detail(workId),
        queryFn: async () => {
            const res = await endpoint({ param: { workId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('作品の取得に失敗しました');
            }
            return res.json();
        },
    });
}
