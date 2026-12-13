import { useCharacters } from '../api/get-characters';

/**
 * 作品の削除されていない人物を、選択欄の選択肢にする（関係の人物・相手の候補と、関係タブの絞り込みで使う）
 * @param workId 作品 ID
 * @returns 人物の選択肢（取得中は呼び出し元で中断される）
 */
export function useCharacterOptions(workId: string) {
    // 登場人物一覧（削除済みを含む）
    const characters = useCharacters(workId).data.data.list;
    return characters
        .filter((character) => !character.deleteFlg)
        .map((character) => ({ value: character.id, label: character.name }));
}
