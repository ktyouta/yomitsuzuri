import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.books[':bookId'].works.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 201>;
export type CreateWorkRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type ViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class CreateWorkError extends Error {
    readonly violations?: ViolationType[];

    constructor(message: string, violations?: ViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    bookId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: ViolationType[]) => void;
};

export function useCreateWorkMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: CreateWorkRequestBodyType) => {
            const res = await endpoint({ param: { bookId: props.bookId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new CreateWorkError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new CreateWorkError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: CreateWorkError) => {
            props.onError(error.message, error.violations);
        },
    });
}
