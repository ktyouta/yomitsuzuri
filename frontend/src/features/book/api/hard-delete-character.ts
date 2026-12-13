import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1['deleted-characters'][':characterId'].$delete;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;

type PropsType = {
    characterId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 削除済みの登場人物を完全に削除する（元に戻せない）
 * @param props 登場人物 ID・成功時と失敗時の処理
 * @returns 登場人物の完全削除の mutation
 */
export function useHardDeleteCharacterMutation(props: PropsType) {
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
