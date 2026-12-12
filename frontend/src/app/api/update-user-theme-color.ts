import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.user['theme-color'].$patch;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type RequestType = InferRequestType<typeof endpoint>;

type PropsType = {
    onSuccess?: (data: SuccessResponseType) => void;
    onError: (message: string) => void;
};

/**
 * テーマカラー設定の更新
 * @param props 成功時・失敗時の処理
 * @returns テーマカラー設定更新のミューテーション
 */
export function useUpdateUserThemeColorMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: { json: RequestType['json'] }) => {
            const res = await endpoint({
                json: data.json,
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess?.(data);
        },
        onError: (error: Error) => {
            props.onError(error.message);
        },
    });
}
