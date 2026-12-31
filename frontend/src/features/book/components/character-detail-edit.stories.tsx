import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type UpdateCharacterErrorType } from '../hooks/use-character-detail-edit';
import { type UpdateCharacterFormType } from '../types/update-character-request-type';
import { CharacterDetailEdit } from './character-detail-edit';

const meta: Meta<typeof CharacterDetailEdit> = {
    title: 'features/book/character-detail-edit',
    component: CharacterDetailEdit,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CharacterDetailEdit>;

// 性別の選択肢
const GENDER_OPTIONS = [
    { value: '', label: '未選択' },
    { value: '1', label: '男性' },
    { value: '2', label: '女性' },
];

// アイコンの候補
const ICONS = [
    { id: 1, emoji: '👤' },
    { id: 2, emoji: '👨‍💼' },
    { id: 3, emoji: '👩‍💼' },
];

type StoryArgsType = {
    name?: string;
    error?: UpdateCharacterErrorType;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function CharacterDetailEditStory(props: StoryArgsType) {
    const name = props.name ?? '山田 太郎';
    const { register, formState: { errors } } = useForm<UpdateCharacterFormType>({
        defaultValues: {
            name,
            iconId: 2,
            age: '30代',
            genderId: '1',
            occupation: '探偵',
            characteristic: '左利き。\nいつも黒い傘を持っている。',
            memo: '依頼人と以前から知り合い？',
        },
    });

    return (
        <CharacterDetailEdit
            name={name}
            error={props.error ?? null}
            register={register}
            errors={errors}
            genderOptions={GENDER_OPTIONS}
            isLoading={false}
            onCancel={() => undefined}
            onSave={async () => undefined}
            icons={ICONS}
            selectedIconId={2}
            selectedIconEmoji="👨‍💼"
            isIconDialogOpen={false}
            openIconDialog={() => undefined}
            closeIconDialog={() => undefined}
            selectIcon={() => undefined}
        />
    );
}

export const Default: Story = {
    render: () => <CharacterDetailEditStory />,
};

// 名前が長く、折り返す
export const LongName: Story = {
    render: () => <CharacterDetailEditStory name="長い長い名前のテスト：ジョン・ハミッシュ・ワトスン・アンド・シャーロック・ホームズ" />,
};

// 更新 API が入力エラーを返した
export const WithErrors: Story = {
    render: () => (
        <CharacterDetailEditStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'name', message: '名前は100文字以内で入力してください' },
                ],
            }}
        />
    ),
};

// 作品内に同名の登場人物がいる
export const WithDuplicateName: Story = {
    render: () => (
        <CharacterDetailEditStory error={{ message: '同名の登場人物が既に登録されています。', violations: [] }} />
    ),
};
