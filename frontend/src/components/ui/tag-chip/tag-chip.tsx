import { cn } from "@/utils/cn";

type PropsType = {
    /** タグ名 */
    label: string;
    /** 選択中かどうか */
    isSelected: boolean;
    /** 押したときの処理（選択の切り替え） */
    onClick: () => void;
    /** 追加のクラス（幅・配置の調整用） */
    className?: string;
};

/**
 * 選択できるタグ（選択中は主ボタン、未選択は副ボタンと同じ色）
 */
export function TagChip({ label, isSelected, onClick, className }: PropsType) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={isSelected}
            className={cn(
                "inline-flex h-9 max-w-full items-center rounded-md border px-4 text-[15px] transition",
                isSelected
                    ? "border-accent-surface bg-accent-surface text-white hover:brightness-90"
                    : "border-line bg-surface text-ink hover:bg-canvas",
                className
            )}
        >
            <span className="truncate">{label}</span>
        </button>
    );
}
