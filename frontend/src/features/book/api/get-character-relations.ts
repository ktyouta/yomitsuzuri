import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { characterRelationKeys } from './query-key';

const endpoint = rpc.api.v1.works[':workId']['character-relations'].$get;

// 登場人物関係一覧の1件分
export type CharacterRelationListItemType = InferResponseType<typeof endpoint, 200>['data']['list'][number];

// 作品が存在しない（他ユーザーの書籍の作品・削除済みの作品を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 作品の登場人物関係一覧の取得設定（取得と、先行して取得を始める処理で共有する）
 * @param workId 作品 ID
 * @returns 登場人物関係一覧の取得設定
 */
export function characterRelationsQueryOptions(workId: string) {
    return queryOptions({
        queryKey: characterRelationKeys.list(workId),
        queryFn: async () => {
            const res = await endpoint({ param: { workId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('人物関係の一覧の取得に失敗しました');
            }
            return res.json();
        },
    });
}

/**
 * 作品の登場人物関係一覧を取得する（Suspense 対応。削除済みの関係を含み、末尾に並ぶ。人物または相手が削除済みの関係は含まない）
 * 作品が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param workId 作品 ID
 * @returns 登場人物関係一覧のクエリ
 */
export function useCharacterRelations(workId: string) {
    return useSuspenseQuery(characterRelationsQueryOptions(workId));
}
