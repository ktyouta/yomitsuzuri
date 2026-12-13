import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1.characters[':characterId'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
export type UpdateCharacterRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type UpdateCharacterViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class UpdateCharacterError extends Error {
    readonly violations?: UpdateCharacterViolationType[];

    constructor(message: string, violations?: UpdateCharacterViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    characterId: string;
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: UpdateCharacterViolationType[]) => void;
};

/**
 * 登場人物を更新する（名前・年齢・性別・職業・特徴・メモ）
 * @param props 登場人物 ID・成功時と失敗時の処理
 * @returns 登場人物更新の mutation
 */
export function useUpdateCharacterMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: UpdateCharacterRequestBodyType) => {
            const res = await endpoint({ param: { characterId: props.characterId }, json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new UpdateCharacterError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateCharacterError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateCharacterError) => {
            props.onError(error.message, error.violations);
        },
    });
}
