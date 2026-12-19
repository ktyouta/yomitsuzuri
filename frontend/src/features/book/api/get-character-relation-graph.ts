import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { characterRelationGraphKeys } from './query-key';

const endpoint = rpc.api.v1.works[':workId']['character-relation-graph'].$get;

// 人物相関図の人物の1件分
export type CharacterRelationGraphCharacterItemType = InferResponseType<typeof endpoint, 200>['data']['characters'][number];

// 人物相関図の関係の1件分
export type CharacterRelationGraphRelationItemType = InferResponseType<typeof endpoint, 200>['data']['relations'][number];

// 作品が存在しない（他ユーザーの書籍の作品・削除済みの作品・削除済みの書籍の作品を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 作品の人物相関図を取得する（Suspense 対応。削除済みの人物・関係と、人物または相手が削除済みの関係は含まない）
 * 作品が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param workId 作品 ID
 * @returns 人物相関図のクエリ
 */
export function useCharacterRelationGraphQuery(workId: string) {
    return useSuspenseQuery({
        queryKey: characterRelationGraphKeys.detail(workId),
        queryFn: async () => {
            const res = await endpoint({ param: { workId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('人物相関図の取得に失敗しました');
            }
            return res.json();
        },
    });
}
