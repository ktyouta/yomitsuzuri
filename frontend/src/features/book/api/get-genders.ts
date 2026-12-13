import { rpc } from '@/lib/rpc-client';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { genderKeys } from './query-key';

const endpoint = rpc.api.v1.genders.$get;

// 性別の1件分
export type GenderType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// 性別一覧の取得設定（取得と、先行して取得を始める処理で共有する）
export const gendersQueryOptions = queryOptions({
    queryKey: genderKeys.all,
    queryFn: async () => {
        const res = await endpoint();
        if (!res.ok) {
            throw new Error('性別一覧の取得に失敗しました');
        }
        return res.json();
    },
});

/**
 * 性別一覧を取得する（Suspense 対応。登場人物の追加・編集のフォームで使う）
 * @returns 性別一覧のクエリ
 */
export function useGenders() {
    return useSuspenseQuery(gendersQueryOptions);
}
