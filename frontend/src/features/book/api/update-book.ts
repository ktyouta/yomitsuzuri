import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.books[':bookId'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
export type UpdateBookRequestBodyType = InferRequestType<typeof endpoint>['json'];

type PropsType = {
    bookId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 書籍を更新する（書籍の情報と、削除されていない作品の並び順）
 * @param props 書籍 ID・成功時と失敗時の処理
 * @returns 書籍更新の mutation
 */
export function useUpdateBookMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: UpdateBookRequestBodyType) => {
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
