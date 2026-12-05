import type { Meta, StoryObj } from "@storybook/react";
import { Button, type PropsType } from "./button";

const meta: Meta<PropsType> = {
    title: "components/ui/button",
    component: Button,
    tags: ["autodocs"],
    argTypes: {
        variant: {
            control: "select",
            options: ["primary", "secondary", "danger"],
        },
        disabled: { control: "boolean" },
        onClick: { action: "clicked" },
    },
};

export default meta;
type Story = StoryObj<PropsType>;

export const Primary: Story = {
    args: {
        variant: "primary",
        children: "検索",
    },
};

export const Secondary: Story = {
    args: {
        variant: "secondary",
        children: "キャンセル",
    },
};

export const Danger: Story = {
    args: {
        variant: "danger",
        children: "削除",
    },
};

export const Disabled: Story = {
    args: {
        variant: "primary",
        children: "検索",
        disabled: true,
    },
};
