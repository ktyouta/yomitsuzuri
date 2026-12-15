import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { wordKeys } from './query-key';

const endpoint = rpc.api.v1.words[':wordId'].$get;

// 気になるワード詳細
export type WordDetailType = InferResponseType<typeof endpoint, 200>['data'];

// 気になるワードが存在しない（他ユーザーの書籍のワード・削除済みの作品または書籍のワードを含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 気になるワード詳細を取得する（Suspense 対応）
 * 気になるワードが存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param wordId 気になるワード ID
 * @returns 気になるワード詳細のクエリ
 */
export function useWord(wordId: string) {
    return useSuspenseQuery({
        queryKey: wordKeys.detail(wordId),
        queryFn: async () => {
            const res = await endpoint({ param: { wordId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('気になるワードの取得に失敗しました');
            }
            return res.json();
        },
    });
}
