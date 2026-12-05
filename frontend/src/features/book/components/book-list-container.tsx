import { Loading } from '@/components';
import { Suspense } from 'react';
import { useBookList } from '../hooks/use-book-list';
import { BookList } from './book-list';

/**
 * 書籍一覧の状態を組み立てて表示する（一覧の取得中は Suspense の fallback を表示する）
 */
function BookListContent() {
    // 書籍一覧画面に表示する値と、操作のイベントハンドラ
    const props = useBookList();
    return (
        <BookList
            {...props}
        />
    );
}

/**
 * 書籍一覧画面
 */
export function BookListContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <BookListContent />
        </Suspense>
    );
}
