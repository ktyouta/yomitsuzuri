import { MONTH_LIST } from '@/constants/date-options';
import { getDayList } from '@/utils/date-select-options';
import { KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Meta, StoryObj } from '@storybook/react';
import { useFieldArray, useForm } from 'react-hook-form';
import { type CreateBookErrorType } from '../hooks/use-create-book';
import { type CreateBookFormType } from '../types/create-book-request-type';
import { CreateBook } from './create-book';

const meta: Meta<typeof CreateBook> = {
    title: 'features/create-book',
    component: CreateBook,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof CreateBook>;

// アイコンの候補
const ICONS = [
    { id: 1, emoji: '📖' },
    { id: 2, emoji: '🏆' },
    { id: 3, emoji: '⭐' },
];

type StoryArgsType = {
    error?: CreateBookErrorType;
    selectedTags?: string[];
};

/**
 * 表示を確かめるための画面（操作は表示の切り替えだけを行う）
 */
function CreateBookStory(props: StoryArgsType) {
    const { register, control, formState: { errors } } = useForm<CreateBookFormType>({
        defaultValues: {
            title: '',
            iconId: 1,
            authorNames: [{ name: '綾辻行人' }, { name: '' }],
            publishedDate: { year: '1987', month: '09', day: '' },
            currentPage: '',
            memo: '',
            tags: [],
        },
    });
    const authorFieldArray = useFieldArray({ control, name: 'authorNames' });
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    return (
        <CreateBook
            error={props.error ?? null}
            register={register}
            errors={errors}
            authors={authorFieldArray.fields}
            sensors={sensors}
            addAuthor={() => authorFieldArray.append({ name: '' })}
            removeAuthor={(index) => authorFieldArray.remove(index)}
            moveAuthorUp={(index) => authorFieldArray.move(index, index - 1)}
            moveAuthorDown={(index) => authorFieldArray.move(index, index + 1)}
            handleDragEnd={() => undefined}
            dayOptions={getDayList('1987', MONTH_LIST[8].value)}
            isLoading={false}
            handleConfirm={async () => undefined}
            icons={ICONS}
            selectedIconId={1}
            selectedIconEmoji="📖"
            isIconDialogOpen={false}
            openIconDialog={() => undefined}
            closeIconDialog={() => undefined}
            selectIcon={() => undefined}
            selectedTags={props.selectedTags ?? []}
            candidateTags={['本格', 'ミステリー', '館']}
            isTagDialogOpen={false}
            openTagDialog={() => undefined}
            closeTagDialog={() => undefined}
            tagInput=""
            changeTagInput={() => undefined}
            keyDownTagInput={() => undefined}
            addTag={() => undefined}
            toggleTag={() => undefined}
            removeTag={() => undefined}
            tagErrMessage=""
            isClearDialogOpen={false}
            openClearDialog={() => undefined}
            closeClearDialog={() => undefined}
            confirmClear={() => undefined}
        />
    );
}

export const Default: Story = {
    render: () => <CreateBookStory />,
};

// タグを設定している（ボタンに数のバッジが出る）
export const WithTags: Story = {
    render: () => <CreateBookStory selectedTags={['本格', '館']} />,
};

// 登録 API がエラーを返した
export const WithErrors: Story = {
    render: () => (
        <CreateBookStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'title', message: 'タイトルは100文字以内で入力してください' },
                    { field: 'authorNames', message: '著者名が重複しています' },
                ],
            }}
        />
    ),
};
