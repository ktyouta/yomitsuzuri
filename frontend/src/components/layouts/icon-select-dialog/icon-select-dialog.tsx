import { Dialog } from '@/components';
import { cn } from '@/utils/cn';
import { HiCheck } from 'react-icons/hi2';

type IconOptionType = {
    id: number;
    emoji: string;
};

type PropsType = {
    isOpen: boolean;
    onClose: () => void;
    icons: IconOptionType[];
    selectedIconId: number;
    onSelect: (iconId: number) => void;
};

/**
 * アイコン選択ダイアログ（押したアイコンを選んで閉じるのは呼び出し元が行う）
 */
export function IconSelectDialog(props: PropsType) {

    const { isOpen, onClose, icons, selectedIconId, onSelect } = props;

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            title="アイコンを選択"
            size="medium"
            contentClassName="max-h-[60dvh] sm:max-w-3xl"
        >
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                {icons.map((icon) => {
                    const isSelected = icon.id === selectedIconId;
                    return (
                        <button
                            key={icon.id}
                            type="button"
                            onClick={() => onSelect(icon.id)}
                            aria-pressed={isSelected}
                            className={cn(
                                'relative flex aspect-square items-center justify-center rounded-md border-2 text-2xl transition-colors',
                                isSelected ? 'border-accent-surface bg-canvas' : 'border-line hover:bg-canvas'
                            )}
                        >
                            {icon.emoji}
                            {isSelected && (
                                <HiCheck className="absolute -right-1 -top-1 size-4 shrink-0 rounded-full bg-accent-surface p-0.5 text-white" />
                            )}
                        </button>
                    );
                })}
            </div>
        </Dialog>
    );
}
