import { rpc } from '@/lib/rpc-client';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { iconKeys } from './query-key';

const endpoint = rpc.api.v1.icons.$get;

// アイコンの1件分
export type IconType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// アイコン一覧の取得設定（取得と、先行して取得を始める処理で共有する）
export const iconsQueryOptions = queryOptions({
    queryKey: iconKeys.all,
    queryFn: async () => {
        const res = await endpoint();
        if (!res.ok) {
            throw new Error('アイコン一覧の取得に失敗しました');
        }
        return res.json();
    },
});

/**
 * アイコン一覧を取得する（Suspense 対応。書籍の登録・編集のフォームで使う）
 * @returns アイコン一覧のクエリ
 */
export function useIcons() {
    return useSuspenseQuery(iconsQueryOptions);
}
