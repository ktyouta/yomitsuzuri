import { DEFAULT_THEME_COLOR, isThemeColorType, type ThemeColorType } from '@/constants/theme-color';
import { createCtx } from '@/utils/create-ctx';
import { type ReactNode, useEffect, useState } from 'react';

const THEME_COLOR_STORAGE_KEY = 'theme-color';

// テーマカラー状態
export const ThemeColorContext = createCtx<ThemeColorType>();
// テーマカラー状態(setter)
export const SetThemeColorContext = createCtx<React.Dispatch<React.SetStateAction<ThemeColorType>>>();

type PropsType = {
    children: ReactNode;
};

/**
 * localStorage からテーマカラーの初期値を取得
 * @returns 保存済みのテーマカラー（ない・選択肢にない場合は初期値）
 */
function getInitialThemeColor(): ThemeColorType {
    const stored = localStorage.getItem(THEME_COLOR_STORAGE_KEY);
    return isThemeColorType(stored) ? stored : DEFAULT_THEME_COLOR;
}

export function ThemeColorProvider(props: PropsType) {

    // テーマカラー状態
    const [themeColor, setThemeColor] = useState<ThemeColorType>(getInitialThemeColor);

    // 各コンポーネントでテーマカラー別のクラスを持たせなくて済むよう、切り替え箇所を <html> 1箇所に集約する
    useEffect(() => {
        document.documentElement.dataset.accent = themeColor;
        localStorage.setItem(THEME_COLOR_STORAGE_KEY, themeColor);
    }, [themeColor]);

    return (
        <ThemeColorContext.Provider value={themeColor}>
            <SetThemeColorContext.Provider value={setThemeColor}>
                {props.children}
            </SetThemeColorContext.Provider>
        </ThemeColorContext.Provider>
    );
}
