import { Dialog } from '@/components';
import { type ThemeColorType } from '@/constants/theme-color';
import { HiCheck } from 'react-icons/hi2';

type PropsType = {
    isOpen: boolean;
    onClose: () => void;
    themeColor: ThemeColorType;
    onSelect: (themeColor: ThemeColorType) => void;
};

// 色の丸は、選んでいるテーマに関係なく各色を見せるため、各テーマのライトの塗りの色（accent-surface）を直接指定する
const THEME_COLOR_OPTIONS: { value: ThemeColorType; label: string; swatchClassName: string }[] = [
    { value: 'indigo', label: '藍', swatchClassName: 'bg-[#2F4468]' },
    { value: 'green', label: '深緑', swatchClassName: 'bg-[#24564A]' },
    { value: 'teal', label: '青碧', swatchClassName: 'bg-[#0F6E77]' },
    { value: 'wine', label: 'えんじ', swatchClassName: 'bg-[#8A2F45]' },
    { value: 'plum', label: '葡萄', swatchClassName: 'bg-[#6B4080]' },
    { value: 'gold', label: '金茶', swatchClassName: 'bg-[#8F5A1C]' },
];

/**
 * テーマ設定ダイアログ
 */
export function ThemeColorSelectDialog(props: PropsType) {

    return (
        <Dialog
            isOpen={props.isOpen}
            onClose={props.onClose}
            title="テーマ設定"
            size="small"
        >
            <div className="flex flex-col gap-2">
                {THEME_COLOR_OPTIONS.map((option) => {
                    const isSelected = option.value === props.themeColor;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => props.onSelect(option.value)}
                            className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors ${isSelected ? 'border-accent bg-canvas' : 'border-line hover:bg-canvas'
                                }`}
                        >
                            <span className={`size-6 shrink-0 rounded-full ${option.swatchClassName}`} />
                            <span className="flex-1 text-base font-medium text-ink">
                                {option.label}
                            </span>
                            {isSelected && <HiCheck className="size-5 shrink-0 text-accent" />}
                        </button>
                    );
                })}
            </div>
        </Dialog>
    );
}
