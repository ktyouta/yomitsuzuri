import { Loading } from '@/components';
import { Suspense } from 'react';
import { useTrashDetail } from '../hooks/use-trash-detail';
import { TrashDetail } from './trash-detail';

/**
 * ゴミ箱の書籍の詳細の状態を組み立てて表示する
 */
function TrashDetailContent() {
    // ゴミ箱の書籍の詳細に表示する値と、操作のイベントハンドラ
    const props = useTrashDetail();
    return <TrashDetail {...props} />;
}

/**
 * ゴミ箱の書籍の詳細画面（書籍の取得中は Suspense の fallback を表示する）
 */
export function TrashDetailContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <TrashDetailContent />
        </Suspense>
    );
}
