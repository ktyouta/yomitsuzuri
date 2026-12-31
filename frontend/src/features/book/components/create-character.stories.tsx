import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type CreateCharacterErrorType } from '../hooks/use-create-character';
import { type CreateCharacterFormType } from '../types/create-character-request-type';
import { CreateCharacter } from './create-character';

const meta: Meta<typeof CreateCharacter> = {
    title: 'features/book/create-character',
    component: CreateCharacter,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CreateCharacter>;

// 性別の選択肢（先頭は未選択）
const GENDER_OPTIONS = [
    { value: '', label: '未選択' },
    { value: '1', label: '男性' },
    { value: '2', label: '女性' },
    { value: '3', label: 'その他' },
];

// アイコンの候補
const ICONS = [
    { id: 1, emoji: '👤' },
    { id: 2, emoji: '👨‍💼' },
    { id: 3, emoji: '👩‍💼' },
];

type StoryArgsType = {
    error?: CreateCharacterErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function CreateCharacterStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<CreateCharacterFormType>({
        defaultValues: {
            name: '',
            iconId: 1,
            age: '',
            genderId: '',
            occupation: '',
            characteristic: '',
            memo: '',
        },
    });

    return (
        <CreateCharacter
            workTitle="夜の訪問者"
            error={props.error ?? null}
            register={register}
            errors={errors}
            genderOptions={GENDER_OPTIONS}
            isLoading={false}
            handleConfirm={async () => undefined}
            onBack={() => undefined}
            icons={ICONS}
            selectedIconId={1}
            selectedIconEmoji="👤"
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
    render: () => <CreateCharacterStory />,
};

// 追加 API が入力エラーを返した
export const WithErrors: Story = {
    render: () => (
        <CreateCharacterStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'name', message: '名前は100文字以内で入力してください' },
                    { field: 'genderId', message: '指定された性別は存在しません。' },
                ],
            }}
        />
    ),
};

// 削除済みの人物と名前が重複した
export const WithDuplicateDeletedName: Story = {
    render: () => (
        <CreateCharacterStory error={{ message: '同名の登場人物が既に登録されています（削除済み）。復元するか、別の名前にしてください。', violations: [] }} />
    ),
};
