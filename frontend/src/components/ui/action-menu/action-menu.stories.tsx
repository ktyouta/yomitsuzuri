import type { Meta, StoryObj } from '@storybook/react';
import { ActionMenu } from './action-menu';

const meta: Meta<typeof ActionMenu> = {
    title: 'ui/action-menu',
    component: ActionMenu,
    decorators: [(Story) => <div className="flex min-h-[200px] justify-end p-6"><Story /></div>],
    args: {
        isOpen: false,
        onOpen: () => undefined,
        onClose: () => undefined,
        items: [
            { label: '編集', onClick: () => undefined },
            { label: '削除', onClick: () => undefined, isDanger: true },
        ],
        ariaLabel: '操作のメニュー',
    },
};

export default meta;
type Story = StoryObj<typeof ActionMenu>;

export const Default: Story = {};

// メニューを開いている
export const Open: Story = {
    args: {
        isOpen: true,
    },
};
