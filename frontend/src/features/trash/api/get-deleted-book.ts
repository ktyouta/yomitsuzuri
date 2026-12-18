import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { deletedBookKeys } from './query-key';

const endpoint = rpc.api.v1['deleted-books'][':bookId'].$get;

// ゴミ箱の書籍の詳細
export type DeletedBookDetailType = InferResponseType<typeof endpoint, 200>['data'];

// 書籍が存在しない（他ユーザーの書籍・削除されていない書籍を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * ゴミ箱の書籍の詳細を取得する（Suspense 対応）
 * 書籍が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param bookId 書籍 ID
 * @returns ゴミ箱の書籍の詳細のクエリ
 */
export function useDeletedBook(bookId: string) {
    return useSuspenseQuery({
        queryKey: deletedBookKeys.detail(bookId),
        queryFn: async () => {
            const res = await endpoint({ param: { bookId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('ゴミ箱の書籍の取得に失敗しました');
            }
            return res.json();
        },
    });
}
