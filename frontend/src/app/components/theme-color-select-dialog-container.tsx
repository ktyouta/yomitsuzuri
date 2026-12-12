import { ThemeColorSelectDialog } from '@/components/layouts/theme-color-select-dialog/theme-color-select-dialog';
import { type ThemeColorType } from '@/constants/theme-color';
import { toast } from 'react-toastify';
import { useUpdateUserThemeColorMutation } from '../api/update-user-theme-color';
import { LoginUserContext, SetLoginUserContext } from './login-user-provider';
import { SetThemeColorContext, ThemeColorContext } from './theme-color-provider';

type PropsType = {
    isOpen: boolean;
    onClose: () => void;
};

export function ThemeColorSelectDialogContainer(props: PropsType) {

    // テーマカラー状態
    const themeColor = ThemeColorContext.useCtx();
    // テーマカラー状態(setter)
    const setThemeColor = SetThemeColorContext.useCtx();
    // ログインユーザー情報
    const loginUser = LoginUserContext.useCtx();
    // ログインユーザー情報(setter)
    const setLoginUser = SetLoginUserContext.useCtx();
    // テーマカラー更新ミューテーション
    const updateThemeColorMutation = useUpdateUserThemeColorMutation({
        onError: (message: string) => {
            toast.error(message);
        },
    });

    /**
     * テーマカラー選択
     * 見た目を即時反映し、DBへの保存は裏で行う（失敗時のみ元に戻す）
     * @param next 選択されたテーマカラー
     */
    function handleSelect(next: ThemeColorType) {
        const previousThemeColor = themeColor;
        setThemeColor(next);
        props.onClose();

        if (!loginUser) {
            return;
        }

        updateThemeColorMutation.mutate(
            { json: { themeColor: next } },
            {
                onSuccess: () => {
                    setLoginUser((prev) => (prev ? { ...prev, themeColor: next } : prev));
                },
                onError: () => {
                    setThemeColor(previousThemeColor);
                },
            }
        );
    }

    return (
        <ThemeColorSelectDialog
            isOpen={props.isOpen}
            onClose={props.onClose}
            themeColor={themeColor}
            onSelect={handleSelect}
        />
    );
}
