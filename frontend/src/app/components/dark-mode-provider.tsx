import { createCtx } from '@/utils/create-ctx';
import { type ReactNode, useEffect, useState } from 'react';

const DARK_MODE_STORAGE_KEY = 'theme';

export type DarkModeType = 'light' | 'dark';

// ダークモード状態
export const DarkModeContext = createCtx<DarkModeType>();
// ダークモード状態(setter)
export const SetDarkModeContext = createCtx<React.Dispatch<React.SetStateAction<DarkModeType>>>();

type PropsType = {
    children: ReactNode;
};

/**
 * localStorage からダークモードの初期値を取得
 */
function getInitialDarkMode(): DarkModeType {
    const stored = localStorage.getItem(DARK_MODE_STORAGE_KEY);
    return stored === 'dark' ? 'dark' : 'light';
}

export function DarkModeProvider(props: PropsType) {

    // ダークモード状態
    const [darkMode, setDarkMode] = useState<DarkModeType>(getInitialDarkMode);

    // 各コンポーネントで dark: クラスを動的生成しなくて済むよう、切り替え箇所を <html> 1箇所に集約する
    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode === 'dark');
        localStorage.setItem(DARK_MODE_STORAGE_KEY, darkMode);
    }, [darkMode]);

    return (
        <DarkModeContext.Provider value={darkMode}>
            <SetDarkModeContext.Provider value={setDarkMode}>
                {props.children}
            </SetDarkModeContext.Provider>
        </DarkModeContext.Provider>
    );
}
