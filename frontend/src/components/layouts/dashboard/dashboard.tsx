import { type LoginUserType } from '@/app/api/verify';
import { type DarkModeType } from '@/app/components/dark-mode-provider';
import { Footer } from '@/components';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { HiBars3, HiOutlineArrowLeftOnRectangle, HiOutlineMoon, HiOutlineSun, HiOutlineUserCircle } from 'react-icons/hi2';
import { IoTriangle } from 'react-icons/io5';
import { matchPath, NavLink, useLocation } from 'react-router-dom';

type PropsType = {
    children: ReactNode;
    loginUser: LoginUserType;
    moveHome: () => void;
    moveUserInfoUpdate(): void;
    movePasswordUpdate(): void;
    logout(): void;
    openThemeColorSettings(): void;
    theme: DarkModeType;
    toggleTheme(): void;
    navItems: {
        to: string;
        label: string;
        icon: ReactNode;
        // to 以外に、選択状態にする URL のパターン（配下の URL を含む）
        activePaths?: readonly string[];
    }[];
};

// サイドバーを常時展開表示する最小幅（Tailwind の lg ブレークポイント）
const SIDEBAR_ALWAYS_OPEN_MIN_WIDTH_PX = 1024;

/**
 * メニュー項目が選択状態かを判定する
 * @param pathname 現在の URL のパス
 * @param isActive NavLink による to との一致判定
 * @param activePaths to 以外に選択状態にする URL のパターン
 * @returns 選択状態の場合は true
 */
function isNavItemActive(pathname: string, isActive: boolean, activePaths: readonly string[] | undefined): boolean {
    return isActive || (activePaths ?? []).some((path) => matchPath({ path, end: false }, pathname));
}

export function Dashboard(props: PropsType) {
    // サイドバー展開フラグ。true=展開(w-64) / false=折りたたみ
    // lg未満: 展開時のみオーバーレイ表示。折りたたみ時は非表示(w-0)。ヘッダーのハンバーガーで開く。
    // lg以上: flex レイアウト内で幅のみ変化。折りたたみ時はアイコン表示(w-20)。
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= SIDEBAR_ALWAYS_OPEN_MIN_WIDTH_PX);
    // ユーザーメニュー表示フラグ
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    // 現在の URL
    const { pathname } = useLocation();

    return (
        <div className="flex min-h-screen w-full bg-canvas">

            {/* オーバーレイ背景（lg未満・サイドバー展開時のみ表示） */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* サイドバー */}
            <nav
                className={`flex flex-col overflow-hidden bg-sidebar transition-all duration-300 fixed inset-y-0 left-0 z-40 lg:relative lg:inset-auto lg:z-auto ${isSidebarOpen ? 'w-64' : 'w-0 lg:w-20'}`}
                style={{ paddingTop: 'max(env(safe-area-inset-top), 1.5rem)' }}
            >
                {/* 開閉ボタン */}
                <div
                    className={`mb-8 flex shrink-0 items-center py-2 text-white ${isSidebarOpen ? 'justify-end px-4' : 'justify-center'}`}
                >
                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="flex size-11 items-center justify-center"
                        aria-label={isSidebarOpen ? 'サイドバーを閉じる' : 'サイドバーを開く'}
                    >
                        <HiBars3 className="h-6 w-6" />
                    </button>
                </div>

                {/* メニューリスト */}
                <div className="flex-1 overflow-y-auto pb-3">
                    {
                        props.navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                onClick={() => { if (window.innerWidth < SIDEBAR_ALWAYS_OPEN_MIN_WIDTH_PX) setIsSidebarOpen(false); }}
                                className={({ isActive }) =>
                                    `flex items-center px-6 py-4 text-base font-medium transition-colors whitespace-nowrap ${isSidebarOpen ? '' : 'justify-center'
                                    } ${isNavItemActive(pathname, isActive, item.activePaths)
                                        ? 'bg-white/[0.12] text-white shadow-[inset_2px_0_0_rgba(255,255,255,0.85)] hover:text-white'
                                        : 'text-white/[0.82] hover:text-white'
                                    }`
                                }
                            >
                                <span className={isSidebarOpen ? 'mr-3' : ''}>{item.icon}</span>
                                <span className={isSidebarOpen ? 'block' : 'hidden'}>{item.label}</span>
                            </NavLink>
                        ))
                    }
                </div>
            </nav>

            {/* メインエリア */}
            <div className="flex min-w-0 flex-1 flex-col">

                {/* ヘッダー */}
                <header className="sticky top-0 z-20 md:relative flex h-14 sm:h-[70px] w-full items-center border-b border-line bg-surface pl-4 pr-4 text-ink sm:pl-6 sm:pr-[50px]">
                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(true)}
                        className={`mr-3 text-ink-sub hover:text-ink lg:hidden ${isSidebarOpen ? 'hidden' : ''}`}
                        aria-label="メニューを開く"
                    >
                        <HiBars3 className="h-6 w-6" />
                    </button>
                    <div className="flex-1 min-w-0">
                        <span
                            className="truncate text-[18px] sm:text-[28px] font-bold text-brand cursor-pointer"
                            onClick={props.moveHome}
                        >
                            yomitsuzuri
                        </span>
                    </div>
                    {/* ユーザーアイコン */}
                    <div className="relative flex shrink-0 cursor-pointer items-center text-ink"
                        onClick={() => { setIsUserMenuOpen(true) }}
                    >
                        <span className="mr-[5px] text-base sm:mr-[10px] sm:text-[18px]">
                            {props.loginUser.name}
                        </span>
                        <HiOutlineUserCircle className="mr-[5px] size-7 shrink-0 sm:mr-[12px] sm:size-8" />
                        <IoTriangle className={`size-3 shrink-0 sm:size-4 ${isUserMenuOpen ? 'rotate-0' : 'rotate-180'}`} />
                        {/* ユーザーメニュー */}
                        {
                            isUserMenuOpen &&
                            <div className="w-64 absolute top-12 right-0 text-sm rounded-lg bg-surface border border-line shadow-lg z-20 py-2">
                                <button className="block w-full text-left px-5 py-3 text-ink hover:bg-canvas transition-colors"
                                    onClick={props.moveUserInfoUpdate}
                                >
                                    ユーザー情報更新
                                </button>
                                <button className="block w-full text-left px-5 py-3 text-ink hover:bg-canvas transition-colors"
                                    onClick={props.movePasswordUpdate}
                                >
                                    パスワード更新
                                </button>
                                <button className="block w-full text-left px-5 py-3 text-ink hover:bg-canvas transition-colors"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        props.openThemeColorSettings();
                                        setIsUserMenuOpen(false);
                                    }}
                                >
                                    テーマ設定
                                </button>
                                <button className="flex w-full items-center justify-between px-5 py-3 text-ink hover:bg-canvas transition-colors"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        props.toggleTheme();
                                        setIsUserMenuOpen(false);
                                    }}
                                >
                                    <span>ダークモード</span>
                                    {props.theme === 'dark'
                                        ? <HiOutlineMoon className="size-5" />
                                        : <HiOutlineSun className="size-5" />
                                    }
                                </button>
                                <div className="border-t border-line my-2" />
                                <button className="flex w-full items-center gap-2 text-left px-5 py-3 text-ink hover:bg-canvas transition-colors"
                                    onClick={props.logout}
                                >
                                    <HiOutlineArrowLeftOnRectangle className="size-5" />
                                    ログアウト
                                </button>
                            </div>
                        }
                    </div>
                    {
                        isUserMenuOpen &&
                        <div className="fixed inset-0 z-10"
                            onClick={() => { setIsUserMenuOpen(false) }}
                        />
                    }
                </header>

                {/* メインコンテンツ */}
                <main className="flex w-full flex-1 flex-col">
                    {props.children}
                </main>

                <Footer />
            </div>
        </div>
    );
}
