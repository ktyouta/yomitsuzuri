import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type UpdateWorkErrorType } from '../hooks/use-work-detail-edit';
import { type UpdateWorkFormType } from '../types/update-work-request-type';
import { WorkDetailEdit } from './work-detail-edit';

const meta: Meta<typeof WorkDetailEdit> = {
    title: 'features/book/work-detail-edit',
    component: WorkDetailEdit,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof WorkDetailEdit>;

// アイコンの候補
const ICONS = [
    { id: 1, emoji: '📖' },
    { id: 2, emoji: '📗' },
    { id: 3, emoji: '⭐' },
];

type StoryArgsType = {
    title?: string;
    error?: UpdateWorkErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function WorkDetailEditStory(props: StoryArgsType) {
    const title = props.title ?? 'ぼうぼう森、燃えた';
    const { register, formState: { errors } } = useForm<UpdateWorkFormType>({
        defaultValues: {
            title,
            iconId: 2,
            memo: '犯人は2章の時点で登場している気がする…\n橋が落ちた時刻を確認する。',
        },
    });

    return (
        <WorkDetailEdit
            title={title}
            error={props.error ?? null}
            register={register}
            errors={errors}
            isLoading={false}
            onCancel={() => undefined}
            onSave={async () => undefined}
            icons={ICONS}
            selectedIconId={2}
            selectedIconEmoji="📗"
            isIconDialogOpen={false}
            openIconDialog={() => undefined}
            closeIconDialog={() => undefined}
            selectIcon={() => undefined}
        />
    );
}

export const Default: Story = {
    render: () => <WorkDetailEditStory />,
};

// 作品名が長く、折り返す
export const LongTitle: Story = {
    render: () => <WorkDetailEditStory title="長い長い作品名のテスト：ある館で起きた連続殺人事件と、その真相に至るまでの記録" />,
};

// 更新 API が入力エラーを返した
export const WithErrors: Story = {
    render: () => (
        <WorkDetailEditStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'title', message: '作品名は100文字以内で入力してください' },
                ],
            }}
        />
    ),
};

// 他の画面で作品が更新されていた
export const WithConflict: Story = {
    render: () => (
        <WorkDetailEditStory error={{ message: '作品が他の画面で更新されています。最新の情報を読み込み直してください。', violations: [] }} />
    ),
};
