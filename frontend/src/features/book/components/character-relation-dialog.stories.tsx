import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type CharacterRelationDialogErrorType } from '../hooks/use-character-relation-dialog';
import { type CharacterRelationFormType } from '../types/character-relation-request-type';
import { CharacterRelationDialog } from './character-relation-dialog';

const meta: Meta<typeof CharacterRelationDialog> = {
    title: 'features/book/character-relation-dialog',
    component: CharacterRelationDialog,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;
type Story = StoryObj<typeof CharacterRelationDialog>;

// 人物の選択肢
const CHARACTER_OPTIONS = [
    { value: '', label: '選択してください' },
    { value: 'c1', label: '山田 太郎' },
    { value: 'c2', label: '佐藤 花子' },
    { value: 'c3', label: '鈴木 一郎' },
];

type StoryArgsType = {
    title?: string;
    defaultValues?: CharacterRelationFormType;
    error?: CharacterRelationDialogErrorType;
    isSaving?: boolean;
};

/**
 * 表示を確かめるための画面（操作は何もしない）
 */
function CharacterRelationDialogStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<CharacterRelationFormType>({
        defaultValues: props.defaultValues ?? { characterId: 'c1', targetCharacterId: '', relationName: '' },
    });

    return (
        <CharacterRelationDialog
            title={props.title ?? '関係を追加'}
            error={props.error ?? null}
            register={register}
            errors={errors}
            characterOptions={CHARACTER_OPTIONS}
            isSaving={props.isSaving ?? false}
            onSave={async () => undefined}
            onClose={() => undefined}
        />
    );
}

// 追加（人物に表示中の人物を選んだ状態）
export const Create: Story = {
    render: () => <CharacterRelationDialogStory />,
};

// 編集（今の値を入れた状態）
export const Edit: Story = {
    render: () => (
        <CharacterRelationDialogStory
            title="関係を編集"
            defaultValues={{ characterId: 'c1', targetCharacterId: 'c2', relationName: '兄' }}
        />
    ),
};

// 同じ関係が登録済み
export const WithDuplicateError: Story = {
    render: () => (
        <CharacterRelationDialogStory
            defaultValues={{ characterId: 'c1', targetCharacterId: 'c2', relationName: '兄' }}
            error={{ message: '同じ関係が既に登録されています。', violations: [] }}
        />
    ),
};

// 保存中
export const Saving: Story = {
    render: () => (
        <CharacterRelationDialogStory
            defaultValues={{ characterId: 'c1', targetCharacterId: 'c2', relationName: '兄' }}
            isSaving={true}
        />
    ),
};
