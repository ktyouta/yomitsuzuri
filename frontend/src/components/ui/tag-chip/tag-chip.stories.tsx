import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { TagChip } from "./tag-chip";

const meta: Meta<typeof TagChip> = {
    title: "components/ui/tag-chip",
    component: TagChip,
    tags: ["autodocs"],
    argTypes: {
        onClick: { action: "clicked" },
    },
};

export default meta;
type Story = StoryObj<typeof TagChip>;

export const Selected: Story = {
    args: {
        label: "ミステリー",
        isSelected: true,
    },
};

export const NotSelected: Story = {
    args: {
        label: "短編集",
        isSelected: false,
    },
};

export const LongLabel: Story = {
    decorators: [(Story) => <div className="w-40"><Story /></div>],
    args: {
        label: "とても長いタグの名前が入った場合の表示",
        isSelected: false,
    },
};

// × で外せるタグ
export const Removable: Story = {
    render: function Render() {
        const [tags, setTags] = useState<string[]>(["ミステリー", "短編集", "とても長いタグの名前が入った場合の表示"]);

        return (
            <div className="flex w-72 flex-wrap gap-2.5">
                {tags.map((tag) => (
                    <TagChip
                        key={tag}
                        label={tag}
                        onRemove={() => setTags((prev) => prev.filter((e) => e !== tag))}
                    />
                ))}
            </div>
        );
    },
};

// 押すと選択が切り替わる例
export const Toggle: Story = {
    render: function Render() {
        const [selectedTags, setSelectedTags] = useState<string[]>(["ミステリー"]);
        const tags = ["ミステリー", "短編集", "幻想", "古典"];

        return (
            <div className="flex flex-wrap gap-2.5">
                {tags.map((tag) => (
                    <TagChip
                        key={tag}
                        label={tag}
                        isSelected={selectedTags.includes(tag)}
                        onClick={() => setSelectedTags((prev) => prev.includes(tag) ? prev.filter((e) => e !== tag) : [...prev, tag])}
                    />
                ))}
            </div>
        );
    },
};
