import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * ボタンの種類
 * - primary: 主ボタン（画面・ダイアログで中心となる操作）
 * - secondary: 副ボタン（キャンセル・戻る・補助的な操作）
 * - danger: 削除ボタン
 */
type Variant = "primary" | "secondary" | "danger";

export type PropsType = ComponentPropsWithoutRef<"button"> & {
    variant: Variant,
    children: ReactNode,
};

const variantClasses: Record<Variant, string> = {
    primary: "border-accent-surface bg-accent-surface text-white enabled:hover:brightness-90",
    secondary: "border-line bg-surface text-ink enabled:hover:bg-canvas",
    danger: "border-danger-fill bg-danger-fill text-white enabled:hover:brightness-90",
};

/**
 * ボタン（高さ・余白は className で上書きできる）
 */
export function Button({ variant, children, className, ...props }: PropsType) {

    return (
        <button
            type="button"
            {...props}
            className={cn(
                "inline-flex h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-[22px] text-[15px] font-medium transition",
                "disabled:cursor-not-allowed disabled:opacity-50",
                variantClasses[variant],
                className
            )}
        >
            {children}
        </button>
    );
}
