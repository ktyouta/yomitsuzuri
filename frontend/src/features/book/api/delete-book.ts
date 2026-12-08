import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.books[':bookId'].$delete;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type DeleteBookRequestBodyType = InferRequestType<typeof endpoint>['json'];

type PropsType = {
    bookId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 書籍を削除する（ゴミ箱へ移す）
 * @param props 書籍 ID・成功時と失敗時の処理
 * @returns 書籍削除の mutation
 */
export function useDeleteBookMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: DeleteBookRequestBodyType) => {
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
