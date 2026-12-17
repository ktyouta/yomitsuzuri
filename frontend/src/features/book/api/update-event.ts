import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.events[':eventId'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
export type UpdateEventRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type UpdateEventViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class UpdateEventError extends Error {
    readonly violations?: UpdateEventViolationType[];

    constructor(message: string, violations?: UpdateEventViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    eventId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: UpdateEventViolationType[]) => void;
};

/**
 * 出来事を更新する（発生タイミング・内容）
 * @param props 出来事 ID・成功時と失敗時の処理
 * @returns 出来事更新の mutation
 */
export function useUpdateEventMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: UpdateEventRequestBodyType) => {
            const res = await endpoint({ param: { eventId: props.eventId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new UpdateEventError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateEventError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateEventError) => {
            props.onError(error.message, error.violations);
        },
    });
}
