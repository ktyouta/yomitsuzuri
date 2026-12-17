import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type UpdateEventErrorType } from '../hooks/use-event-detail-edit';
import { type UpdateEventFormType } from '../types/update-event-request-type';
import { EventDetailEdit } from './event-detail-edit';

const meta: Meta<typeof EventDetailEdit> = {
    title: 'features/book/event-detail-edit',
    component: EventDetailEdit,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof EventDetailEdit>;

type StoryArgsType = {
    error?: UpdateEventErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function EventDetailEditStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<UpdateEventFormType>({
        defaultValues: {
            occurredTiming: '3日目の夜',
            content: '屋敷の主人が書斎で倒れているのが見つかる。\n扉には内側から鍵がかかっていた。',
        },
    });

    return (
        <EventDetailEdit
            error={props.error ?? null}
            register={register}
            errors={errors}
            isLoading={false}
            onCancel={() => undefined}
            onSave={async () => undefined}
        />
    );
}

export const Default: Story = {
    render: () => <EventDetailEditStory />,
};

// 更新 API が入力エラーを返した
export const WithErrors: Story = {
    render: () => (
        <EventDetailEditStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'content', message: '内容は2000文字以内で入力してください' },
                ],
            }}
        />
    ),
};

// 編集中に出来事が削除された
export const WithNotFound: Story = {
    render: () => (
        <EventDetailEditStory error={{ message: '出来事が見つかりませんでした。', violations: [] }} />
    ),
};
