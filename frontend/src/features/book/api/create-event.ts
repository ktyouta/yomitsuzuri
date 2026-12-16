import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.works[':workId'].events.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 201>;
export type CreateEventRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type CreateEventViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class CreateEventError extends Error {
    readonly violations?: CreateEventViolationType[];

    constructor(message: string, violations?: CreateEventViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    workId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: CreateEventViolationType[]) => void;
};

/**
 * 出来事を追加する（時系列順の末尾に追加される）
 * @param props 作品 ID・成功時と失敗時の処理
 * @returns 出来事追加の mutation
 */
export function useCreateEventMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: CreateEventRequestBodyType) => {
            const res = await endpoint({ param: { workId: props.workId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new CreateEventError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new CreateEventError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: CreateEventError) => {
            props.onError(error.message, error.violations);
        },
    });
}
