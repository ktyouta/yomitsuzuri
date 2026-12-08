import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { bookKeys } from './query-key';

const endpoint = rpc.api.v1.books[':bookId'].$get;

// 書籍詳細
export type BookDetailType = InferResponseType<typeof endpoint, 200>['data'];

// 書籍が存在しない（他ユーザーの書籍・削除済みを含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 書籍詳細を取得する（Suspense 対応。閲覧・編集の両方で使う）
 * 書籍が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param bookId 書籍 ID
 * @returns 書籍詳細のクエリ
 */
export function useBook(bookId: string) {
    return useSuspenseQuery({
        queryKey: bookKeys.detail(bookId),
        queryFn: async () => {
            const res = await endpoint({ param: { bookId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('書籍の取得に失敗しました');
            }
            return res.json();
        },
    });
}
