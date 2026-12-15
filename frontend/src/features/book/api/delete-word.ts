import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.words[':wordId'].$delete;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;

type PropsType = {
    wordId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 気になるワードを削除する（論理削除）
 * @param props 気になるワード ID・成功時と失敗時の処理
 * @returns 気になるワード削除の mutation
 */
export function useDeleteWordMutation(props: PropsType) {
    return useMutation({
        mutationFn: async () => {
            const res = await endpoint({ param: { wordId: props.wordId } });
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
