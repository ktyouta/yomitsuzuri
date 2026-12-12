import type { Meta, StoryObj } from '@storybook/react';
import { ThemeColorSelectDialog } from './theme-color-select-dialog';

const meta: Meta<typeof ThemeColorSelectDialog> = {
    title: 'components/layouts/theme-color-select-dialog',
    component: ThemeColorSelectDialog,
    tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof ThemeColorSelectDialog>;

export const Default: Story = {
    args: {
        isOpen: true,
        onClose: () => {},
        themeColor: 'indigo',
        onSelect: () => {},
    },
};

export const Dark: Story = {
    args: {
        ...Default.args,
    },
    decorators: [
        (Story) => (
            <div className="dark">
                <Story />
            </div>
        ),
    ],
};
