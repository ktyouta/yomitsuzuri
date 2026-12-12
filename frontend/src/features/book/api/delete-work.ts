import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.works[':workId'].$delete;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type DeleteWorkRequestBodyType = InferRequestType<typeof endpoint>['json'];

type PropsType = {
    workId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * 作品を削除する（配下の登場人物などの記録も、あわせて削除される）
 * @param props 作品 ID・成功時と失敗時の処理
 * @returns 作品削除の mutation
 */
export function useDeleteWorkMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: DeleteWorkRequestBodyType) => {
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
