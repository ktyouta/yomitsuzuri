import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.works[':workId']['event-order'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
export type UpdateEventOrderRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 別の画面で出来事が足された・削除された（並びが一致しない）ときのステータス
const CONFLICT_STATUS = 409;

/**
 * 並びの競合（409）かどうかを保持する専用のエラー
 */
class UpdateEventOrderError extends Error {
    readonly isConflict: boolean;

    constructor(message: string, isConflict: boolean) {
        super(message);
        this.isConflict = isConflict;
    }
}

type PropsType = {
    workId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, isConflict: boolean) => void;
};

/**
 * 作品の出来事の並び順（時系列順）を更新する
 * @param props 作品 ID・成功時と失敗時の処理
 * @returns 出来事の並び順更新の mutation
 */
export function useUpdateEventOrderMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: UpdateEventOrderRequestBodyType) => {
            const res = await endpoint({ param: { workId: props.workId }, json: data });
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateEventOrderError(error.message, res.status === CONFLICT_STATUS);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateEventOrderError) => {
            props.onError(error.message, error.isConflict);
        },
    });
}
