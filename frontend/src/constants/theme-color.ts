/**
 * 選択できるテーマカラー
 */
export type ThemeColorType = 'indigo' | 'green' | 'teal' | 'wine' | 'plum' | 'gold';

/**
 * テーマカラーの初期値
 */
export const DEFAULT_THEME_COLOR: ThemeColorType = 'indigo';

/**
 * ThemeColorType の値かどうかを判定する
 * @param value 判定する値
 * @returns ThemeColorType の値であれば true
 */
export function isThemeColorType(value: string | null): value is ThemeColorType {
    return value === 'indigo' || value === 'green' || value === 'teal' || value === 'wine' || value === 'plum' || value === 'gold';
}
