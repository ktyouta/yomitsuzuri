import { rpc } from '@/lib/rpc-client';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { characterIconKeys } from './query-key';

const endpoint = rpc.api.v1['character-icons'].$get;

// 人物アイコンの1件分
export type CharacterIconType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// 人物アイコン一覧の取得設定（取得と、先行して取得を始める処理で共有する）
export const characterIconsQueryOptions = queryOptions({
    queryKey: characterIconKeys.all,
    queryFn: async () => {
        const res = await endpoint();
        if (!res.ok) {
            throw new Error('人物アイコン一覧の取得に失敗しました');
        }
        return res.json();
    },
});

/**
 * 人物アイコン一覧を取得する（Suspense 対応。登場人物の追加・編集のフォームで使う）
 * @returns 人物アイコン一覧のクエリ
 */
export function useCharacterIcons() {
    return useSuspenseQuery(characterIconsQueryOptions);
}
