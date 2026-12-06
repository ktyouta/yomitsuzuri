import { rpc } from '@/lib/rpc-client';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { tagKeys } from './query-key';

const endpoint = rpc.api.v1.tags.$get;

// ユーザーのすべてのタグの一覧の取得設定（取得と、先行して取得を始める処理で共有する）
export const tagsQueryOptions = queryOptions({
    queryKey: tagKeys.all,
    queryFn: async () => {
        const res = await endpoint();
        if (!res.ok) {
            throw new Error('タグの取得に失敗しました');
        }
        return res.json();
    },
});

/**
 * ユーザーのすべてのタグの一覧を取得する（Suspense 対応。書籍の登録・編集でタグを付けるときの候補に使う）
 * 削除済みの書籍だけに付いているタグも含む（登録時の既存のタグ名の判定と同じ範囲にするため）
 * @returns タグ一覧のクエリ
 */
export function useTags() {
    return useSuspenseQuery(tagsQueryOptions);
}
