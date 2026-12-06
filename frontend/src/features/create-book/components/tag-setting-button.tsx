import { cn } from '@/utils/cn';
import { HiOutlineTag } from 'react-icons/hi2';

type PropsType = {
    selectedTagCount: number;
    openTagDialog: () => void;
    className?: string;
};

/**
 * タグ設定ダイアログを開くボタン（設定中のタグの数をバッジで表示する）
 */
export function TagSettingButton(props: PropsType) {

    const { selectedTagCount, openTagDialog, className } = props;

    return (
        <button
            type="button"
            onClick={openTagDialog}
            className={cn('relative shrink-0 rounded-full bg-tint p-[9px] text-accent hover:brightness-95 sm:p-[11px]', className)}
            aria-label="タグを設定"
        >
            <HiOutlineTag className="size-[22px] sm:size-[26px]" />
            {selectedTagCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-surface px-1 text-xs font-bold text-white">
                    {selectedTagCount}
                </span>
            )}
        </button>
    );
}
