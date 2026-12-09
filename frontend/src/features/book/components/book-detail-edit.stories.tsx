import { MONTH_LIST } from '@/constants/date-options';
import { getDayList } from '@/utils/date-select-options';
import { KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Meta, StoryObj } from '@storybook/react';
import { useFieldArray, useForm } from 'react-hook-form';
import { type UpdateBookErrorType } from '../hooks/use-book-detail-edit';
import { type UpdateBookFormType } from '../types/update-book-request-type';
import { BookDetailEdit } from './book-detail-edit';

const meta: Meta<typeof BookDetailEdit> = {
    title: 'features/book/book-detail-edit',
    component: BookDetailEdit,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="flex min-h-screen bg-canvas"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof BookDetailEdit>;

// アイコンの候補
const ICONS = [
    { id: 1, emoji: '📖' },
    { id: 2, emoji: '📘' },
    { id: 3, emoji: '📗' },
];

type StoryArgsType = {
    error?: UpdateBookErrorType;
};

/**
 * 表示を確かめるための画面（操作は表示の切り替えだけを行う）
 */
function BookDetailEditStory(props: StoryArgsType) {
    const { register, control, formState: { errors } } = useForm<UpdateBookFormType>({
        defaultValues: {
            title: 'どんどん橋、落ちた',
            iconId: 2,
            authorNames: [{ name: '綾辻行人' }],
            publishedDate: { year: '1999', month: '10', day: '' },
            currentPage: '120',
            readingStatus: '2',
            memo: '短編集。',
            tags: [{ id: 'tag-1', name: 'ミステリー' }],
            works: [
                { workId: 'work-1', title: 'どんどん橋、落ちた', icon: '📘' },
                { workId: 'work-2', title: 'ぼうぼう森、燃えた', icon: null },
            ],
        },
    });
    const authorFieldArray = useFieldArray({ control, name: 'authorNames' });
    const workFieldArray = useFieldArray({ control, name: 'works' });
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    return (
        <BookDetailEdit
            title="どんどん橋、落ちた"
            error={props.error ?? null}
            register={register}
            errors={errors}
            authors={authorFieldArray.fields}
            works={workFieldArray.fields}
            deletedWorks={[{ id: 'work-3', title: '伊園家の崩壊', icon: '📖' }]}
            sensors={sensors}
            addAuthor={() => authorFieldArray.append({ name: '' })}
            removeAuthor={(index) => authorFieldArray.remove(index)}
            moveAuthorUp={(index) => authorFieldArray.move(index, index - 1)}
            moveAuthorDown={(index) => authorFieldArray.move(index, index + 1)}
            handleAuthorDragEnd={() => undefined}
            moveWorkUp={(index) => workFieldArray.move(index, index - 1)}
            moveWorkDown={(index) => workFieldArray.move(index, index + 1)}
            handleWorkDragEnd={() => undefined}
            dayOptions={getDayList('1999', MONTH_LIST[9].value)}
            readingStatusOptions={[
                { label: '未読', value: '1' },
                { label: '読書中', value: '2' },
                { label: '読了', value: '3' },
            ]}
            isLoading={false}
            onCancel={() => undefined}
            onSave={async () => undefined}
            icons={ICONS}
            selectedIconId={2}
            selectedIconEmoji="📘"
            isIconDialogOpen={false}
            openIconDialog={() => undefined}
            closeIconDialog={() => undefined}
            selectIcon={() => undefined}
            selectedTags={['ミステリー']}
            candidateTags={['ミステリー', '短編集']}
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
        />
    );
}

export const Default: Story = {
    render: () => <BookDetailEditStory />,
};

// 更新 API がエラーを返した
export const WithError: Story = {
    render: () => <BookDetailEditStory error={{ message: '書籍が他の画面で更新されています。最新の情報を読み込み直してください。', violations: [] }} />,
};

// 更新 API が入力エラーを返した
export const WithViolations: Story = {
    render: () => (
        <BookDetailEditStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'title', message: 'タイトルは100文字以内で入力してください' },
                    { field: 'memo', message: 'メモは2000文字以内で入力してください' },
                ],
            }}
        />
    ),
};
