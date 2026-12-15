import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.words[':wordId'].restore.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;

type PropsType = {
    wordId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 削除済みの気になるワードを復元する
 * @param props 気になるワード ID・成功時と失敗時の処理
 * @returns 気になるワード復元の mutation
 */
export function useRestoreWordMutation(props: PropsType) {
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
