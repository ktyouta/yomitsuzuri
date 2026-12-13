import { Loading } from '@/components';
import { Suspense, useState } from 'react';
import { BookDetail } from './book-detail';

type ModeType = 'view' | 'edit';

/**
 * 書籍詳細画面の閲覧・編集モードを切り替えて表示する（書籍・候補の取得中は Suspense の fallback を表示する）
 */
function BookDetailContent() {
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

    return (
        <BookDetail
            mode={mode}
            onStartEdit={startEdit}
            onReturnToView={returnToView}
        />
    );
}

/**
 * 書籍詳細画面
 */
export function BookDetailContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <BookDetailContent />
        </Suspense>
    );
}
