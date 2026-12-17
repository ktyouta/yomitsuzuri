import { KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { type EventViewType } from '../hooks/use-work-events';
import { WorkEventsSort } from './work-events-sort';

const meta: Meta<typeof WorkEventsSort> = {
    title: 'features/book/work-events-sort',
    component: WorkEventsSort,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof WorkEventsSort>;

// 並び替える出来事
const EVENTS: EventViewType[] = [
    { id: 'event-1', occurredTiming: '1日目 夜', content: '屋敷に招待状が届く。差出人の名前はなく、封蝋には見慣れない紋章が押されていた。当主はそれを見て顔色を変え、すぐに書斎へこもった。', isDeleted: false },
    { id: 'event-2', occurredTiming: '晩餐会の最中', content: '停電が起き、明かりが戻ると当主の姿が消えていた。', isDeleted: false },
    { id: 'event-3', occurredTiming: null, content: '書斎で遺体が見つかる', isDeleted: false },
];

type StoryArgsType = {
    errMessage?: string;
};

/**
 * 並び替えを試せる画面（保存・キャンセルは何もしない）
 */
function WorkEventsSortStory(props: StoryArgsType) {
    const [events, setEvents] = useState(EVENTS);
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    /**
     * ドラッグで並び替える
     * @param event ドラッグの終了イベント
     */
    function dragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (!over || active.id === over.id) {
            return;
        }
        setEvents((current) => arrayMove(current, current.findIndex((e) => e.id === active.id), current.findIndex((e) => e.id === over.id)));
    }

    return (
        <WorkEventsSort
            events={events}
            errMessage={props.errMessage ?? ''}
            isLoading={false}
            sensors={sensors}
            onDragEnd={dragEnd}
            onMoveUp={(index) => setEvents((current) => arrayMove(current, index, index - 1))}
            onMoveDown={(index) => setEvents((current) => arrayMove(current, index, index + 1))}
            onCancel={() => undefined}
            onSave={() => undefined}
        />
    );
}

export const Default: Story = {
    render: () => <WorkEventsSortStory />,
};

// 別の画面で出来事が足された・削除された
export const WithConflict: Story = {
    render: () => <WorkEventsSortStory errMessage="出来事が他の画面で変更されています。最新の情報を読み込み直してください。" />,
};
