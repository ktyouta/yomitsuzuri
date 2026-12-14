import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { wordKeys } from './query-key';

const endpoint = rpc.api.v1.works[':workId'].words.$get;

// 気になるワード一覧の1件分
export type WordListItemType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// 作品が存在しない（他ユーザーの書籍の作品・削除済みの作品を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 作品の気になるワード一覧の取得設定
 * @param workId 作品 ID
 * @returns 気になるワード一覧の取得設定
 */
export function wordsQueryOptions(workId: string) {
    return queryOptions({
        queryKey: wordKeys.list(workId),
        queryFn: async () => {
            const res = await endpoint({ param: { workId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('気になるワード一覧の取得に失敗しました');
            }
            return res.json();
        },
    });
}

/**
 * 作品の気になるワード一覧を取得する（Suspense 対応。削除済みのワードを含み、末尾に並ぶ）
 * 作品が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param workId 作品 ID
 * @returns 気になるワード一覧のクエリ
 */
export function useWords(workId: string) {
    return useSuspenseQuery(wordsQueryOptions(workId));
}
