import type { Meta, StoryObj } from '@storybook/react';
import { WorkEvents } from './work-events';

const meta: Meta<typeof WorkEvents> = {
    title: 'features/book/work-events',
    component: WorkEvents,
    parameters: {
        layout: 'fullscreen',
    },
    decorators: [(Story) => <div className="min-h-screen bg-canvas p-6 sm:p-12"><Story /></div>],
    args: {
        activeEvents: [
            { id: 'event-1', occurredTiming: '1日目 夜', content: '屋敷に招待状が届く。差出人の名前はなく、封蝋には見慣れない紋章が押されていた。当主はそれを見て顔色を変え、すぐに書斎へこもった。執事によれば、その夜は書斎の明かりが朝まで消えなかったという。', isDeleted: false },
            { id: 'event-2', occurredTiming: '晩餐会の最中', content: '停電が起き、明かりが戻ると当主の姿が消えていた。', isDeleted: false },
            { id: 'event-3', occurredTiming: null, content: '書斎で遺体が見つかる', isDeleted: false },
        ],
        deletedEvents: [
            { id: 'event-4', occurredTiming: '2日目 朝', content: '庭師が足跡を見つける', isDeleted: true },
        ],
        isSortable: true,
        onStartSort: () => undefined,
        onAddEvent: () => undefined,
        onSelectEvent: () => undefined,
    },
};

export default meta;
type Story = StoryObj<typeof WorkEvents>;

export const Default: Story = {};

// 出来事が未登録
export const Empty: Story = {
    args: {
        activeEvents: [],
        deletedEvents: [],
        isSortable: false,
    },
};

// 削除済みの出来事だけ
export const OnlyDeleted: Story = {
    args: {
        activeEvents: [],
        isSortable: false,
    },
};

// 内容に改行・区切りのない長い文字列を含む
export const MultilineContent: Story = {
    args: {
        activeEvents: [
            { id: 'event-1', occurredTiming: '1日目 夜', content: '停電が起きる\n明かりが戻ると当主の姿が消えていた\n執事は物音はしなかったと証言する', isDeleted: false },
            { id: 'event-2', occurredTiming: null, content: 'あ'.repeat(300), isDeleted: false },
        ],
        deletedEvents: [],
    },
};
