import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1['deleted-books'][':bookId'].$delete;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type HardDeleteBookRequestBodyType = InferRequestType<typeof endpoint>['json'];

type PropsType = {
    bookId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * ゴミ箱の書籍を完全に削除する（元に戻せない。作品・登場人物などの記録も、あわせて削除される）
 * @param props 書籍 ID・成功時と失敗時の処理
 * @returns 書籍の完全削除の mutation
 */
export function useHardDeleteBookMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: HardDeleteBookRequestBodyType) => {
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
