import { Loading } from '@/components';
import { Suspense } from 'react';
import { useCreateBook } from '../hooks/use-create-book';
import { CreateBook } from './create-book';

/**
 * 書籍登録画面の状態を組み立てて表示する（アイコン・タグの候補の取得中は Suspense の fallback を表示する）
 */
function CreateBookContent() {
    // 書籍登録画面に表示する値と、操作のイベントハンドラ
    const props = useCreateBook();
    return (
        <CreateBook
            {...props}
        />
    );
}

/**
 * 書籍登録画面
 */
export function CreateBookContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <CreateBookContent />
        </Suspense>
    );
}
