import { Loading } from '@/components';
import { Suspense } from 'react';
import { useBookDetail } from '../hooks/use-book-detail';
import { BookDetail } from './book-detail';

/**
 * 書籍詳細画面の閲覧・編集モードを切り替えて表示する（書籍・候補の取得中は Suspense の fallback を表示する）
 */
function BookDetailContent() {
    // 閲覧・編集モードと、切り替えの操作
    const { mode, startEdit, returnToView } = useBookDetail();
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
