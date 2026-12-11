import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.works[':workId'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
export type UpdateWorkRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type UpdateWorkViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class UpdateWorkError extends Error {
    readonly violations?: UpdateWorkViolationType[];

    constructor(message: string, violations?: UpdateWorkViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    workId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: UpdateWorkViolationType[]) => void;
};

/**
 * 作品を更新する（作品名・アイコン・メモ）
 * @param props 作品 ID・成功時と失敗時の処理
 * @returns 作品更新の mutation
 */
export function useUpdateWorkMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: UpdateWorkRequestBodyType) => {
            const res = await endpoint({ param: { workId: props.workId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new UpdateWorkError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateWorkError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateWorkError) => {
            props.onError(error.message, error.violations);
        },
    });
}
