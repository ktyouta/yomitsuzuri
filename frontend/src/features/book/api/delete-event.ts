import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.events[':eventId'].$delete;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;

type PropsType = {
    eventId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 出来事を削除する（論理削除）
 * @param props 出来事 ID・成功時と失敗時の処理
 * @returns 出来事削除の mutation
 */
export function useDeleteEventMutation(props: PropsType) {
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
