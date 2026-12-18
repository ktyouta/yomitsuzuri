import { Dashboard } from '@/components/layouts/dashboard/dashboard';
import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { resetAccessToken } from '@/stores/access-token-store';
import { startTransition, useState } from 'react';
import { HiOutlineHome, HiOutlinePlusCircle, HiOutlineTrash } from 'react-icons/hi2';
import { Navigate, Outlet } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUpdateUserDarkModeMutation } from '../api/update-user-dark-mode';
import { useLogoutMutation } from '../api/logout';
import { LoginUserContext, SetLoginUserContext } from './login-user-provider';
import { ThemeColorSelectDialogContainer } from './theme-color-select-dialog-container';
import { DarkModeContext, SetDarkModeContext } from './dark-mode-provider';

const navItems = [
    {
        to: paths.book.path,
        label: 'ホーム',
        icon: <HiOutlineHome className="h-5 w-5 shrink-0" />,
        // 書籍一覧から辿る画面（作品・人物）でも、ホームを選択状態にする
        activePaths: [paths.workDetail.path, paths.characterDetail.path],
    },
    { to: paths.bookCreate.path, label: '書籍登録', icon: <HiOutlinePlusCircle className="h-5 w-5 shrink-0" /> },
    { to: paths.trash.path, label: 'ゴミ箱', icon: <HiOutlineTrash className="h-5 w-5 shrink-0" /> },
];

export function DashboardContainer() {

    // ログインユーザー情報
    const loginUser = LoginUserContext.useCtx();
    // ダークモード
    const theme = DarkModeContext.useCtx();
    // ダークモード(setter)
    const setTheme = SetDarkModeContext.useCtx();
    // ログインユーザー情報(setter)
    const setLoginUser = SetLoginUserContext.useCtx();
    // ルーティング用
    const { appNavigate } = useAppNavigation();
    // ログアウトミューテーション
    const logoutMutation = useLogoutMutation({
        onSuccess: () => {
            resetAccessToken();
            // 画面遷移と同時に反映する（先にユーザー情報だけが消えると、ProtectedRoute が redirectTo 付きでログイン画面へ移動させるため）
            startTransition(() => {
                setLoginUser(null);
                appNavigate(paths.login.path);
            });
        },
        onError: (message: string) => {
            toast.error(message);
        },
    });
    // テーマ設定ダイアログ開閉フラグ
    const [isThemeColorDialogOpen, setIsThemeColorDialogOpen] = useState(false);
    // ダークモード設定更新ミューテーション
    const updateDarkModeMutation = useUpdateUserDarkModeMutation({
        onError: (message: string) => {
            toast.error(message);
        },
    });

    if (!loginUser) {
        return (
            <Navigate
                to={paths.login.path}
                replace
            />
        );
    }

    /**
     * ユーザー情報更新画面遷移
     */
    function moveUserInfoUpdate() {
        appNavigate(paths.updateUser.path);
    }

    /**
     * パスワード更新画面遷移
     */
    function movePasswordUpdate() {
        appNavigate(paths.updatePassword.path);
    }

    /**
     * ログアウト
     */
    function logout() {
        logoutMutation.mutate();
    }

    /**
     * テーマ設定ダイアログを開く
     */
    function openThemeColorSettings() {
        setIsThemeColorDialogOpen(true);
    }

    /**
     * ダッシュボードのホーム画面遷移
     */
    function moveHome() {
        appNavigate(paths.book.path);
    }

    /**
     * テーマ切替
     * 見た目を即時反映し、DBへの保存は裏で行う（失敗時のみ元に戻す）
     */
    function toggleTheme() {
        const previousTheme = theme;
        const nextDarkMode = theme !== 'dark';

        setTheme(nextDarkMode ? 'dark' : 'light');

        updateDarkModeMutation.mutate(
            { json: { darkMode: nextDarkMode } },
            {
                onSuccess: () => {
                    setLoginUser((prev) => (prev ? { ...prev, darkMode: nextDarkMode } : prev));
                },
                onError: () => {
                    setTheme(previousTheme);
                },
            }
        );
    }

    return (
        <>
            <Dashboard
                loginUser={loginUser}
                moveHome={moveHome}
                moveUserInfoUpdate={moveUserInfoUpdate}
                movePasswordUpdate={movePasswordUpdate}
                logout={logout}
                openThemeColorSettings={openThemeColorSettings}
                theme={theme}
                toggleTheme={toggleTheme}
                navItems={navItems}
            >
                <Outlet />
            </Dashboard>
            <ThemeColorSelectDialogContainer
                isOpen={isThemeColorDialogOpen}
                onClose={() => setIsThemeColorDialogOpen(false)}
            />
        </>
    );
}
