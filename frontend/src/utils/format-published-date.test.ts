import { describe, expect, it } from 'vitest';
import { formatPublishedDate } from './format-published-date';

describe('formatPublishedDate', () => {
    it('未設定（null）の場合は「―」を返す', () => {
        expect(formatPublishedDate(null)).toBe('―');
    });

    it('年だけの場合は「YYYY年」にする', () => {
        expect(formatPublishedDate('1987')).toBe('1987年');
    });

    it('年月の場合は「YYYY年M月」にする（月の先頭の0は付けない）', () => {
        expect(formatPublishedDate('1987-09')).toBe('1987年9月');
    });

    it('年月日の場合は「YYYY年M月D日」にする（月・日の先頭の0は付けない）', () => {
        expect(formatPublishedDate('1987-09-05')).toBe('1987年9月5日');
    });

    it('月・日が2桁の場合はそのまま表示する', () => {
        expect(formatPublishedDate('2001-12-25')).toBe('2001年12月25日');
    });
});
