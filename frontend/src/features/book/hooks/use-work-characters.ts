import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useParams } from 'react-router-dom';
import { type CharacterListItemType, useCharacters } from '../api/get-characters';
import { DEFAULT_CHARACTER_ICON } from '../constants/character-icon';

// 人物カードに表示する値
export type CharacterViewType = {
    id: string;
    name: string;
    icon: string;
    // 未設定は null（カードに項目ごと出さない）
    occupation: string | null;
    age: string | null;
    isDeleted: boolean;
};

/**
 * 登場人物を、人物カードに表示する値にする
 * @param character 登場人物一覧の1件
 * @returns 人物カードに表示する値
 */
function toCharacterView(character: CharacterListItemType): CharacterViewType {
    return {
        id: character.id,
        name: character.name,
        icon: character.icon ?? DEFAULT_CHARACTER_ICON,
        occupation: character.occupation,
        age: character.age,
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
