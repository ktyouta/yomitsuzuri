import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.words[':wordId'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
export type UpdateWordRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type UpdateWordViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class UpdateWordError extends Error {
    readonly violations?: UpdateWordViolationType[];

    constructor(message: string, violations?: UpdateWordViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    wordId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: UpdateWordViolationType[]) => void;
};

/**
 * 気になるワードを更新する（ワード・ページ・メモ）
 * @param props 気になるワード ID・成功時と失敗時の処理
 * @returns 気になるワード更新の mutation
 */
export function useUpdateWordMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: UpdateWordRequestBodyType) => {
            const res = await endpoint({ param: { wordId: props.wordId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new UpdateWordError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateWordError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateWordError) => {
            props.onError(error.message, error.violations);
        },
    });
}
