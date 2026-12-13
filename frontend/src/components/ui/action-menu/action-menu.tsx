import { cn } from "@/utils/cn";
import { HiEllipsisHorizontal } from "react-icons/hi2";

// メニューの項目
export type ActionMenuItemType = {
    label: string;
    onClick: () => void;
    // 戻せない操作など、危険な操作の項目は赤くする
    isDanger?: boolean;
};

type PropsType = {
    isOpen: boolean;
    onOpen: () => void;
    onClose: () => void;
    items: ActionMenuItemType[];
    // ⋯ ボタンの読み上げ名（何の操作のメニューか）
    ariaLabel: string;
};

/**
 * ⋯ ボタンと、押すと開く操作のメニュー
 * 開閉の状態は持たず、呼び出し元から受け取る（一覧の行ごとに置き、開いている行を呼び出し元が1つだけ持つため）
 */
export function ActionMenu(props: PropsType) {

    return (
        <div className="relative shrink-0">
            <button
                type="button"
                onClick={props.onOpen}
                className="flex items-center justify-center rounded-full p-1.5 text-ink-sub hover:bg-canvas hover:text-ink"
                aria-label={props.ariaLabel}
                aria-haspopup="menu"
                aria-expanded={props.isOpen}
            >
                <HiEllipsisHorizontal className="size-6" />
            </button>
            {props.isOpen && (
                <>
                    {/* メニューの外を押したら閉じる */}
                    <div className="fixed inset-0 z-10" onClick={props.onClose} aria-hidden="true" />
                    <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-40 rounded-lg border border-line bg-surface py-1 shadow-lg">
                        {props.items.map((item) => (
                            <button
                                key={item.label}
                                type="button"
                                role="menuitem"
                                onClick={item.onClick}
                                className={cn(
                                    "block w-full px-4 py-2.5 text-left text-base hover:bg-canvas",
                                    item.isDanger ? "text-danger" : "text-ink"
                                )}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
