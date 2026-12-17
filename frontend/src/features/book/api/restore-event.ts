import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.events[':eventId'].restore.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;

type PropsType = {
    eventId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 削除済みの出来事を復元する（復元した出来事は、時系列順の末尾に移る）
 * @param props 出来事 ID・成功時と失敗時の処理
 * @returns 出来事復元の mutation
 */
export function useRestoreEventMutation(props: PropsType) {
    return useMutation({
        mutationFn: async () => {
            const res = await endpoint({ param: { eventId: props.eventId } });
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
