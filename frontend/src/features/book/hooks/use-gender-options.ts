import { useGenders } from '../api/get-genders';
import { GENDER_UNSELECTED } from '../types/create-character-request-type';

// 性別の選択欄の「未選択」の表示
const GENDER_UNSELECTED_LABEL = '未選択';

/**
 * 性別の選択欄の選択肢を作る（登場人物の追加・編集で使う）
 * 先頭の「未選択」は、一度性別を選んだ後に選び直せるよう、選べる選択肢として置く
 * @returns 性別の選択欄の選択肢（取得中は呼び出し元で中断される）
 */
export function useGenderOptions() {
    // 性別の候補
    const genders = useGenders().data.data.list;
    return [
        { value: GENDER_UNSELECTED, label: GENDER_UNSELECTED_LABEL },
        ...genders.map((gender) => ({ value: String(gender.id), label: gender.label })),
    ];
}
