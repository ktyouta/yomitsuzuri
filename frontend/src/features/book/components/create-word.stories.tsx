import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type CreateWordErrorType } from '../hooks/use-create-word';
import { type CreateWordFormType } from '../types/create-word-request-type';
import { CreateWord } from './create-word';

const meta: Meta<typeof CreateWord> = {
    title: 'features/book/create-word',
    component: CreateWord,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CreateWord>;

type StoryArgsType = {
    error?: CreateWordErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function CreateWordStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<CreateWordFormType>({
        defaultValues: {
            text: '',
            page: '',
            memo: '',
        },
    });

    return (
        <CreateWord
            workTitle="夜の訪問者"
            error={props.error ?? null}
            register={register}
            errors={errors}
            isLoading={false}
            handleConfirm={async () => undefined}
            onBack={() => undefined}
            isClearDialogOpen={false}
            openClearDialog={() => undefined}
            closeClearDialog={() => undefined}
            confirmClear={() => undefined}
        />
    );
}

export const Default: Story = {
    render: () => <CreateWordStory />,
};

// 追加 API が入力エラーを返した
export const WithErrors: Story = {
    render: () => (
        <CreateWordStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'text', message: 'ワードは100文字以内で入力してください' },
                    { field: 'page', message: 'ページは1以上の整数で入力してください' },
                ],
            }}
        />
    ),
};

// 削除済みのワードと重複した
export const WithDuplicateDeletedText: Story = {
    render: () => (
        <CreateWordStory error={{ message: '同じワードが既に登録されています（削除済み）。復元するか、別のワードにしてください。', violations: [] }} />
    ),
};
