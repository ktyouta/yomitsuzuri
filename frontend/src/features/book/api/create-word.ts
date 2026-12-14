import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.works[':workId'].words.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 201>;
export type CreateWordRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type CreateWordViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class CreateWordError extends Error {
    readonly violations?: CreateWordViolationType[];

    constructor(message: string, violations?: CreateWordViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    workId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: CreateWordViolationType[]) => void;
};

/**
 * 気になるワードを追加する
 * @param props 作品 ID・成功時と失敗時の処理
 * @returns 気になるワード追加の mutation
 */
export function useCreateWordMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: CreateWordRequestBodyType) => {
            const res = await endpoint({ param: { workId: props.workId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new CreateWordError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new CreateWordError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: CreateWordError) => {
            props.onError(error.message, error.violations);
        },
    });
}
