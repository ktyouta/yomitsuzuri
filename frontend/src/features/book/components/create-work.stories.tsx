import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type CreateWorkErrorType } from '../hooks/use-create-work';
import { type CreateWorkFormType } from '../types/create-work-request-type';
import { CreateWork } from './create-work';

const meta: Meta<typeof CreateWork> = {
    title: 'features/book/create-work',
    component: CreateWork,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CreateWork>;

// アイコンの候補
const ICONS = [
    { id: 1, emoji: '📖' },
    { id: 2, emoji: '🏆' },
    { id: 3, emoji: '⭐' },
];

type StoryArgsType = {
    error?: CreateWorkErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function CreateWorkStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<CreateWorkFormType>({
        defaultValues: {
            title: '',
            iconId: 1,
            memo: '',
        },
    });

    return (
        <CreateWork
            bookTitle="夢十夜"
            error={props.error ?? null}
            register={register}
            errors={errors}
            isLoading={false}
            handleConfirm={async () => undefined}
            onBack={() => undefined}
            icons={ICONS}
            selectedIconId={1}
            selectedIconEmoji="📖"
            isIconDialogOpen={false}
            openIconDialog={() => undefined}
            closeIconDialog={() => undefined}
            selectIcon={() => undefined}
            isClearDialogOpen={false}
            openClearDialog={() => undefined}
            closeClearDialog={() => undefined}
            confirmClear={() => undefined}
        />
    );
}

export const Default: Story = {
    render: () => <CreateWorkStory />,
};

// 追加 API がエラーを返した
export const WithErrors: Story = {
    render: () => (
        <CreateWorkStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'title', message: '作品名は100文字以内で入力してください' },
                ],
            }}
        />
    ),
};

// 削除済みの作品と名前が重複した
export const WithDuplicateDeletedTitle: Story = {
    render: () => (
        <CreateWorkStory error={{ message: '同名の作品が既に登録されています（削除済み）。復元するか、別のタイトルにしてください。', violations: [] }} />
    ),
};
