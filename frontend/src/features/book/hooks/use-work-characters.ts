import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useParams } from 'react-router-dom';
import { type CharacterListItemType, useCharacters } from '../api/get-characters';

// 人物カードに表示する値
export type CharacterViewType = {
    id: string;
    name: string;
    // 職業と年齢をつないだ補足（どちらもない場合は空文字）
    summary: string;
    isDeleted: boolean;
};

// 補足の職業と年齢の区切り
const SUMMARY_SEPARATOR = ' / ';

/**
 * 登場人物を、人物カードに表示する値にする
 * @param character 登場人物一覧の1件
 * @returns 人物カードに表示する値（職業・年齢は値があるものだけをつなぐ）
 */
function toCharacterView(character: CharacterListItemType): CharacterViewType {
    return {
        id: character.id,
        name: character.name,
        summary: [character.occupation, character.age]
            .filter((value) => value !== null)
            .join(SUMMARY_SEPARATOR),
        isDeleted: character.deleteFlg,
    };
}

/**
 * 作品詳細の人物タブの状態と操作をまとめる
 * @returns 人物タブに表示する値と、操作のイベントハンドラ
 */
export function useWorkCharacters() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appNavigate } = useAppNavigation();
    // 人物の追加画面のパス（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const characterCreateHref = paths.characterCreate.getHref(workId);
    // 登場人物一覧（取得中は呼び出し元で中断される）
    const characters = useCharacters(workId).data.data.list.map(toCharacterView);

    /**
     * 人物の追加画面へ移動する
     */
    function addCharacter() {
        appNavigate(characterCreateHref);
    }

    /**
     * 人物の詳細へ移動する
     * @param characterId 登場人物 ID
     */
    function selectCharacter(characterId: string) {
        appNavigate(paths.characterDetail.getHref(characterId));
    }

    return {
        characters,
        onAddCharacter: addCharacter,
        onSelectCharacter: selectCharacter,
    };
}
