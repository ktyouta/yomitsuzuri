import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.books[':bookId'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
export type UpdateBookRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type UpdateBookViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class UpdateBookError extends Error {
    readonly violations?: UpdateBookViolationType[];

    constructor(message: string, violations?: UpdateBookViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    bookId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: UpdateBookViolationType[]) => void;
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
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new UpdateBookError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateBookError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateBookError) => {
            props.onError(error.message, error.violations);
        },
    });
}
