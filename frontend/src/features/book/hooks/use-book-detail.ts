import { useState } from 'react';

type ModeType = 'view' | 'edit';

/**
 * 書籍詳細画面の閲覧・編集モードの切り替えを管理する
 * データの取得・各モードの操作は use-book-detail-view / use-book-detail-edit が行う
 * @returns 現在のモードと、切り替えの操作
 */
export function useBookDetail() {

    // 閲覧・編集モード
    const [mode, setMode] = useState<ModeType>('view');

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
        startEdit,
        returnToView,
    };
}
