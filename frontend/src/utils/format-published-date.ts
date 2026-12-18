import { EMPTY_VALUE } from '@/constants/empty-value';

/**
 * 出版日（YYYY / YYYY-MM / YYYY-MM-DD）を表示の形（1987年9月5日）にする
 * @param value 出版日（未設定は null）
 * @returns 表示する出版日（未設定は「―」。月・日の先頭の0は付けない）
 */
export function formatPublishedDate(value: string | null): string {
    if (value === null) {
        return EMPTY_VALUE;
    }
    const [year, month, day] = value.split('-');
    return [
        `${year}年`,
        month ? `${Number(month)}月` : '',
        day ? `${Number(day)}日` : '',
    ].join('');
}
