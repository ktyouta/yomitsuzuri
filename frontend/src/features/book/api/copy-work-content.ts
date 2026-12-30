import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.works[':workId']['content-copy'].$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 201>;
export type CopyWorkContentRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type CopyWorkContentViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class CopyWorkContentError extends Error {
    readonly violations?: CopyWorkContentViolationType[];

    constructor(message: string, violations?: CopyWorkContentViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    workId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: CopyWorkContentViolationType[]) => void;
};

/**
 * 別の作品の内容をコピーする
 * @param props コピー先の作品 ID・成功時と失敗時の処理
 * @returns 作品の内容コピーの mutation
 */
export function useCopyWorkContentMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: CopyWorkContentRequestBodyType) => {
            const res = await endpoint({ param: { workId: props.workId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new CopyWorkContentError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new CopyWorkContentError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: CopyWorkContentError) => {
            props.onError(error.message, error.violations);
        },
    });
}
