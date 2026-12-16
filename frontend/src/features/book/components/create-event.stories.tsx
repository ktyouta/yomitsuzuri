import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type CreateEventErrorType } from '../hooks/use-create-event';
import { type CreateEventFormType } from '../types/create-event-request-type';
import { CreateEvent } from './create-event';

const meta: Meta<typeof CreateEvent> = {
    title: 'features/book/create-event',
    component: CreateEvent,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CreateEvent>;

type StoryArgsType = {
    error?: CreateEventErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function CreateEventStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<CreateEventFormType>({
        defaultValues: {
            occurredTiming: '',
            content: '',
        },
    });

    return (
        <CreateEvent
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
    render: () => <CreateEventStory />,
};

// 追加 API が入力エラーを返した
export const WithErrors: Story = {
    render: () => (
        <CreateEventStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'occurredTiming', message: '発生タイミングは100文字以内で入力してください' },
                    { field: 'content', message: '内容は2000文字以内で入力してください' },
                ],
            }}
        />
    ),
};
