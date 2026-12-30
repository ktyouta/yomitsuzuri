import { cn } from "@/utils/cn";
import { type ReactNode, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { HiOutlineXMark } from "react-icons/hi2";

type Size = "small" | "medium" | "large";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    title?: string;
    size?: Size;
    closeOnOverlayClick?: boolean;
    closeOnEscape?: boolean;
    contentClassName?: string;
};

const sizeClasses: Record<Size, string> = {
    small: "max-w-sm",
    medium: "max-w-md",
    large: "max-w-lg",
};

export function Dialog({
    isOpen,
    onClose,
    children,
    title,
    size = "medium",
    closeOnOverlayClick = true,
    closeOnEscape = true,
    contentClassName,
}: Props) {
    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (closeOnEscape && event.key === "Escape") {
                onClose();
            }
        },
        [closeOnEscape, onClose]
    );

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) {
        return null;
    }

    const handleOverlayClick = () => {
        if (closeOnOverlayClick) {
            onClose();
        }
    };

    const handleContentClick = (event: React.MouseEvent) => {
        event.stopPropagation();
    };

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "dialog-title" : undefined}
        >
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/50"
                onClick={handleOverlayClick}
                aria-hidden="true"
            />

            {/* Dialog Content */}
            <div
                className={cn(
                    "relative z-10 flex max-h-full w-full flex-col overflow-hidden rounded-lg bg-surface shadow-[0_16px_40px_rgba(0,0,0,0.25)]",
                    sizeClasses[size],
                    contentClassName
                )}
                onClick={handleContentClick}
            >
                {/* Header */}
                {title && (
                    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-tint px-4 py-3">
                        <h2
                            id="dialog-title"
                            className="text-lg font-semibold text-ink"
                        >
                            {title}
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            className="shrink-0 rounded-full p-1 text-ink-sub hover:bg-canvas hover:text-ink"
                            aria-label="閉じる"
                        >
                            <HiOutlineXMark className="size-5" />
                        </button>
                    </div>
                )}

                {/* Body（高さの低い画面でも × を押せるよう、本文だけをスクロールさせる） */}
                <div className="min-h-0 overflow-y-auto p-4">{children}</div>
            </div>
        </div>,
        document.body
    );
}
