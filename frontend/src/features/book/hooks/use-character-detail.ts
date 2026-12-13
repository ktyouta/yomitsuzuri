import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { getFormatDatetime } from '@/utils/date-util';
import { usePrefetchQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useCharacter } from '../api/get-character';
import { gendersQueryOptions } from '../api/get-genders';
import { EMPTY_VALUE } from '../constants/empty-value';

/**
 * 人物詳細の状態と操作をまとめる
 * @returns 人物詳細に表示する値と、操作のイベントハンドラ
 */
export function useCharacterDetail() {

    const { characterId } = useParams();
    if (!characterId) {
        throw new Error('characterId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 編集モードで使う性別の候補の取得を、登場人物の取得と同時に始める（編集モードに入ったときに、読み込み中の表示に切り替わらないようにするため）
    usePrefetchQuery(gendersQueryOptions);
    // 登場人物詳細（取得中は呼び出し元で中断される）
    const character = useCharacter(characterId).data.data;

    /**
     * 人物が属する作品の人物タブへ戻る
     */
    function goBack() {
        appGoBack(paths.workCharacters.getHref(character.workId));
    }

    return {
        name: character.name,
        workTitle: character.workTitle,
        updatedAt: getFormatDatetime(new Date(character.updatedAt), 'yyyy/MM/dd'),
        isDeleted: character.deleteFlg,
        age: character.age ?? EMPTY_VALUE,
        // 性別のマスタが削除済みのときは表示名が null で返るため、ID ではなく表示名で未設定を判定する
        gender: character.genderLabel ?? EMPTY_VALUE,
        occupation: character.occupation ?? EMPTY_VALUE,
        characteristic: character.characteristic ?? EMPTY_VALUE,
        memo: character.memo ?? EMPTY_VALUE,
        relations: character.relations,
        onBack: goBack,
    };
}
