import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferRequestType, InferResponseType } from 'hono/client';

const endpoint = rpc.api.v1['character-relations'][':relationId'].$put;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type UpdateCharacterRelationRequestBodyType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
type UpdateCharacterRelationViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の違反の一覧を保持する専用のエラー
 */
class UpdateCharacterRelationError extends Error {
    readonly violations?: UpdateCharacterRelationViolationType[];

    constructor(message: string, violations?: UpdateCharacterRelationViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

// 更新する関係と、更新内容（関係は行ごとに変わるため、実行時に受け取る）
type MutationVariablesType = {
    relationId: string;
    json: UpdateCharacterRelationRequestBodyType;
};

type PropsType = {
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: UpdateCharacterRelationViolationType[]) => void;
};

/**
 * 登場人物関係を更新する（人物・相手・関係名）
 * @param props 成功時と失敗時の処理
 * @returns 登場人物関係更新の mutation
 */
export function useUpdateCharacterRelationMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (variables: MutationVariablesType) => {
            const res = await endpoint({ param: { relationId: variables.relationId }, json: variables.json });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new UpdateCharacterRelationError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateCharacterRelationError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateCharacterRelationError) => {
            props.onError(error.message, error.violations);
        },
    });
}
