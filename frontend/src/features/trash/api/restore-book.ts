import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.books[':bookId'].restore.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type RestoreBookRequestBodyType = InferRequestType<typeof endpoint>['json'];

type PropsType = {
    bookId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * ゴミ箱の書籍を復元する（作品・登場人物などの記録も、あわせて復元される）
 * @param props 書籍 ID・成功時と失敗時の処理
 * @returns 書籍復元の mutation
 */
export function useRestoreBookMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: RestoreBookRequestBodyType) => {
            const res = await endpoint({ param: { bookId: props.bookId }, json: data });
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
