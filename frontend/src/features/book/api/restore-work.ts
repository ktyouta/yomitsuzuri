import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.works[':workId'].restore.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type RestoreWorkRequestBodyType = InferRequestType<typeof endpoint>['json'];

type PropsType = {
    workId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 削除済みの作品を復元する（配下の登場人物などの記録も、あわせて復元される）
 * @param props 作品 ID・成功時と失敗時の処理
 * @returns 作品復元の mutation
 */
export function useRestoreWorkMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: RestoreWorkRequestBodyType) => {
            const res = await endpoint({ param: { workId: props.workId }, json: data });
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
