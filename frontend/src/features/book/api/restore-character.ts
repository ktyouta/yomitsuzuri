import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.characters[':characterId'].restore.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;

type PropsType = {
    characterId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 削除済みの登場人物を復元する
 * @param props 登場人物 ID・成功時と失敗時の処理
 * @returns 登場人物復元の mutation
 */
export function useRestoreCharacterMutation(props: PropsType) {
    return useMutation({
        mutationFn: async () => {
            const res = await endpoint({ param: { characterId: props.characterId } });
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
