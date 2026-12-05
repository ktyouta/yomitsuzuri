type DateFormat = 'yyyy-MM-dd HH:mm:ss' | 'yyyy/MM/dd' | 'HH:mm:ss' | 'dd-MM-yyyy HH:mm' | 'yyyyMMdd' | 'yyyyMMddHHmmss';

/**
 * 現在日時を取得
 */
export function getNowDatetime(format: DateFormat) {

    return getFormatDatetime(new Date(), format);
}


/**
 * 日付をフォーマット変換する
 * @param date 
 * @param format 
 * @returns 
 */
export function getFormatDatetime(date: Date, format: DateFormat): string {

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = (date.getDate()).toString().padStart(2, "0");
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    let retDate = "";

    if (format === 'yyyyMMdd') {

        retDate = `${year}${month}${day}`;
    }
    else {

        retDate = format.replace('yyyy', String(year))
            .replace('MM', String(month).padStart(2, '0'))
            .replace('dd', String(day).padStart(2, '0'))
            .replace('HH', String(hours).padStart(2, '0'))
            .replace('mm', String(minutes).padStart(2, '0'))
            .replace('ss', String(seconds).padStart(2, '0'));
    }

    return retDate;
}


/**
 * 現在日付(yyyyMMdd)を取得する
 * @param format 
 * @returns 
 */
export function getNowDateYYYYMMDD() {

    return getFormatDatetime(new Date(), 'yyyyMMdd');
}

// 日付の文字列（yyyy-MM-dd）の形式
const DATE_STRING_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * 日付の文字列（yyyy-MM-dd）を、利用者の時間のその日の 0:00 として Date に変換する
 * @param value 日付の文字列
 * @returns 変換した Date。形式が違う・存在しない日付（2026-02-30 等）の場合は null
 */
function parseDateString(value: string): Date | null {

    const match = DATE_STRING_PATTERN.exec(value);
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day);
    date.setFullYear(year);

    // 存在しない日付は Date が繰り上げるため、年月日が変わっていないかで判定する
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null;
    }
    return date;
}

/**
 * 日付の文字列（yyyy-MM-dd）として正しいかを判定する
 * @param value 判定する文字列
 * @returns 形式が yyyy-MM-dd で、存在する日付の場合は true
 */
export function isDateString(value: string): boolean {

    return parseDateString(value) !== null;
}

/**
 * 日付の文字列（yyyy-MM-dd）を、利用者の時間のその日の 0:00 を表す UTC の日時に変換する
 * @param value 日付の文字列
 * @returns UTC の日時（ISO 8601。例: 利用者の時間が日本時間なら 2026-12-05 → 2026-12-04T15:00:00.000Z）。日付として正しくない場合は null
 */
export function toUtcStartOfDay(value: string): string | null {

    const date = parseDateString(value);
    if (!date) {
        return null;
    }
    return date.toISOString();
}

/**
 * 日付の文字列（yyyy-MM-dd）を、利用者の時間の翌日の 0:00 を表す UTC の日時に変換する
 * 終了日を「その日を含む」条件にするため、翌日の 0:00 未満を条件にするときに使う
 * @param value 日付の文字列
 * @returns UTC の日時（ISO 8601。例: 利用者の時間が日本時間なら 2026-12-05 → 2026-12-05T15:00:00.000Z）。日付として正しくない場合は null
 */
export function toUtcStartOfNextDay(value: string): string | null {

    const date = parseDateString(value);
    if (!date) {
        return null;
    }
    date.setDate(date.getDate() + 1);
    return date.toISOString();
}
