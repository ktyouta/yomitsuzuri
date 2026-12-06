import { cn } from "@/utils/cn";
import { HiOutlineXMark } from "react-icons/hi2";

type CommonPropsType = {
    /** タグ名 */
    label: string;
    /** 追加のクラス（幅・配置の調整用） */
    className?: string;
};

// 選べるタグ（押すと選択が切り替わる）
type SelectablePropsType = CommonPropsType & {
    /** 選択中かどうか */
    isSelected: boolean;
    /** 押したときの処理（選択の切り替え） */
    onClick: () => void;
    onRemove?: never;
};

// 外せるタグ（× を押すと外れる）
type RemovablePropsType = CommonPropsType & {
    /** × を押したときの処理（タグを外す） */
    onRemove: () => void;
    isSelected?: never;
    onClick?: never;
};

type PropsType = SelectablePropsType | RemovablePropsType;

// 共通の形（高さ・角丸・余白・文字）
const BASE_CLASS = "inline-flex h-9 max-w-full items-center rounded-md border px-4 text-[15px] transition";

/**
 * タグ
 * - 選べるタグ: 選択中は主ボタン、未選択は副ボタンと同じ色
 * - 外せるタグ: 副ボタンと同じ色で、右端の × で外す
 */
export function TagChip(props: PropsType) {

    if (props.onRemove) {
        return (
            <span className={cn(BASE_CLASS, "gap-1 border-line bg-surface pr-1.5 text-ink", props.className)}>
                <span className="truncate">{props.label}</span>
                <button
                    type="button"
                    onClick={props.onRemove}
                    className="flex size-6 shrink-0 items-center justify-center rounded text-ink-sub hover:bg-canvas hover:text-ink"
                    aria-label={`${props.label}を外す`}
                >
                    <HiOutlineXMark className="size-4" />
                </button>
            </span>
        );
    }

    return (
        <button
            type="button"
            onClick={props.onClick}
            aria-pressed={props.isSelected}
            className={cn(
                BASE_CLASS,
                props.isSelected
                    ? "border-accent-surface bg-accent-surface text-white hover:brightness-90"
                    : "border-line bg-surface text-ink hover:bg-canvas",
                props.className
            )}
        >
            <span className="truncate">{props.label}</span>
        </button>
    );
}
