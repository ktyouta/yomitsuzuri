import { rpc } from '@/lib/rpc-client';
import { NotFoundError } from '@/lib/errors';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';
import { characterKeys } from './query-key';

const endpoint = rpc.api.v1.characters[':characterId'].$get;

// 登場人物詳細
export type CharacterDetailType = InferResponseType<typeof endpoint, 200>['data'];

// 登場人物詳細に表示する関係の1件分
export type CharacterRelationType = CharacterDetailType['relations'][number];

// 登場人物が存在しない（他ユーザーの書籍の登場人物・削除済みの作品または書籍の登場人物を含む）ときのステータス
const NOT_FOUND_STATUS = 404;

/**
 * 登場人物詳細を取得する（Suspense 対応）
 * 登場人物が存在しない場合は NotFoundError を投げ、画面に NotFound を表示させる
 * @param characterId 登場人物 ID
 * @returns 登場人物詳細のクエリ
 */
export function useCharacter(characterId: string) {
    return useSuspenseQuery({
        queryKey: characterKeys.detail(characterId),
        queryFn: async () => {
            const res = await endpoint({ param: { characterId } });
            if (res.status === NOT_FOUND_STATUS) {
                throw new NotFoundError();
            }
            if (!res.ok) {
                throw new Error('登場人物の取得に失敗しました');
            }
            return res.json();
        },
    });
}
