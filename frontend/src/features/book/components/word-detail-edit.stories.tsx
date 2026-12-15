import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type UpdateWordErrorType } from '../hooks/use-word-detail-edit';
import { type UpdateWordFormType } from '../types/update-word-request-type';
import { WordDetailEdit } from './word-detail-edit';

const meta: Meta<typeof WordDetailEdit> = {
    title: 'features/book/word-detail-edit',
    component: WordDetailEdit,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof WordDetailEdit>;

type StoryArgsType = {
    text?: string;
    error?: UpdateWordErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function WordDetailEditStory(props: StoryArgsType) {
    const text = props.text ?? '赤い封筒';
    const { register, formState: { errors } } = useForm<UpdateWordFormType>({
        defaultValues: {
            text,
            page: '42',
            memo: '犯人の手がかり？\n2章の封筒と同じものかもしれない。',
        },
    });

    return (
        <WordDetailEdit
            text={text}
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
    render: () => <WordDetailEditStory />,
};

// ワードが長く、折り返す
export const LongText: Story = {
    render: () => <WordDetailEditStory text="書斎の机の引き出しの奥にしまわれていた、差出人の名前がない赤い封筒" />,
};

// 更新 API が入力エラーを返した
export const WithErrors: Story = {
    render: () => (
        <WordDetailEditStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'text', message: 'ワードは100文字以内で入力してください' },
                ],
            }}
        />
    ),
};

// 作品内に同じワードがある
export const WithDuplicateText: Story = {
    render: () => (
        <WordDetailEditStory error={{ message: '同じワードが既に登録されています。', violations: [] }} />
    ),
};
