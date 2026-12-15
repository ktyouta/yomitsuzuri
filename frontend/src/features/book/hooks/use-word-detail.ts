import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { getFormatDatetime } from '@/utils/date-util';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useWord } from '../api/get-word';
import { EMPTY_VALUE } from '../constants/empty-value';

type ModeType = 'view' | 'edit';

/**
 * ワード詳細の状態と操作（閲覧・編集モードの切り替えを含む）をまとめる
 * @returns ワード詳細に表示する値と、操作のイベントハンドラ
 */
export function useWordDetail() {

    const { wordId } = useParams();
    if (!wordId) {
        throw new Error('wordId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 閲覧・編集モード（URL は変えない）
    const [mode, setMode] = useState<ModeType>('view');
    // 気になるワード詳細（取得中は呼び出し元で中断される）
    const word = useWord(wordId).data.data;
    const workWordsHref = paths.workWords.getHref(word.workId);

    /**
     * 一つ前の画面へ戻る（履歴がない場合はワードタブへ移る）
     */
    function goBack() {
        appGoBack(workWordsHref);
    }

    /**
     * 編集モードへ切り替える
     */
    function startEdit() {
        setMode('edit');
    }

    /**
     * 閲覧モードへ戻す（編集のキャンセル・保存の成功のどちらからも呼ばれる）
     */
    function returnToView() {
        setMode('view');
    }

    return {
        mode,
        onStartEdit: startEdit,
        onReturnToView: returnToView,
        text: word.text,
        workTitle: word.workTitle,
        updatedAt: getFormatDatetime(new Date(word.updatedAt), 'yyyy/MM/dd'),
        isDeleted: word.deleteFlg,
        page: word.page !== null ? String(word.page) : EMPTY_VALUE,
        memo: word.memo ?? EMPTY_VALUE,
        onBack: goBack,
    };
}
