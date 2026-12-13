import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { characterKeys } from './query-key';

const endpoint = rpc.api.v1.works[':workId'].characters.$get;

// 登場人物一覧の1件分
export type CharacterListItemType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// 作品が存在しない（他ユーザーの書籍の作品・削除済みの作品を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 作品の登場人物一覧の取得設定（取得と、先行して取得を始める処理で共有する）
 * @param workId 作品 ID
 * @returns 登場人物一覧の取得設定
 */
export function charactersQueryOptions(workId: string) {
    return queryOptions({
        queryKey: characterKeys.list(workId),
        queryFn: async () => {
            const res = await endpoint({ param: { workId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('登場人物一覧の取得に失敗しました');
            }
            return res.json();
        },
    });
}

/**
 * 作品の登場人物一覧を取得する（Suspense 対応。削除済みの登場人物を含み、末尾に並ぶ）
 * 作品が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param workId 作品 ID
 * @returns 登場人物一覧のクエリ
 */
export function useCharacters(workId: string) {
    return useSuspenseQuery(charactersQueryOptions(workId));
}
