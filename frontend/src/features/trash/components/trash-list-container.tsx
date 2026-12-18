import { Loading } from '@/components';
import { Suspense } from 'react';
import { useTrashList } from '../hooks/use-trash-list';
import { TrashList } from './trash-list';

/**
 * ゴミ箱一覧の状態を組み立てて表示する（一覧の取得中は Suspense の fallback を表示する）
 */
function TrashListContent() {
    // ゴミ箱一覧画面に表示する値と、操作のイベントハンドラ
    const props = useTrashList();
    return (
        <TrashList
            {...props}
        />
    );
}

/**
 * ゴミ箱一覧画面
 */
export function TrashListContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <TrashListContent />
        </Suspense>
    );
}
