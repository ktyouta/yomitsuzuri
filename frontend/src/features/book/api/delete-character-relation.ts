import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1['character-relations'][':relationId'].$delete;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;

type PropsType = {
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 登場人物関係を削除する（論理削除）
 * @param props 成功時と失敗時の処理
 * @returns 登場人物関係削除の mutation（関係は行ごとに変わるため、関係 ID は実行時に受け取る）
 */
export function useDeleteCharacterRelationMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (relationId: string) => {
            const res = await endpoint({ param: { relationId } });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: Error) => {
            props.onError(error.message);
        },
    });
}
