import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useParams } from 'react-router-dom';
import { type WordListItemType, useWords } from '../api/get-words';

// ワードカードに表示する値
export type WordViewType = {
    id: string;
    text: string;
    // 未入力は null（カードに項目ごと出さない）
    page: number | null;
    isDeleted: boolean;
};

/**
 * 気になるワードを、ワードカードに表示する値にする
 * @param word 気になるワード一覧の1件
 * @returns ワードカードに表示する値
 */
function toWordView(word: WordListItemType): WordViewType {
    return {
        id: word.id,
        text: word.text,
        page: word.page,
        isDeleted: word.deleteFlg,
    };
}

/**
 * 作品詳細のワードタブの状態と操作をまとめる
 * @returns ワードタブに表示する値と、操作のイベントハンドラ
 */
export function useWorkWords() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appNavigate } = useAppNavigation();
    // ワードの追加画面のパス（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const wordCreateHref = paths.wordCreate.getHref(workId);
    // 気になるワード一覧（取得中は呼び出し元で中断される）
    const words = useWords(workId).data.data.list.map(toWordView);

    /**
     * ワードの追加画面へ移動する
     */
    function addWord() {
        appNavigate(wordCreateHref);
    }

    /**
     * ワードの詳細へ移動する
     * @param wordId 気になるワード ID
     */
    function selectWord(wordId: string) {
        appNavigate(paths.wordDetail.getHref(wordId));
    }

    return {
        words,
        onAddWord: addWord,
        onSelectWord: selectWord,
    };
}
