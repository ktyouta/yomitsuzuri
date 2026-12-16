import { Loading } from '@/components';
import { Suspense } from 'react';
import { useEventDetail } from '../hooks/use-event-detail';
import { EventDetail } from './event-detail';

/**
 * 出来事詳細の状態を組み立てて表示する
 */
function EventDetailContent() {
    // 出来事詳細に表示する値と、操作のイベントハンドラ
    const props = useEventDetail();
    return <EventDetail {...props} />;
}

/**
 * 出来事詳細（取得中は読み込み中を表示する）
 */
export function EventDetailContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <EventDetailContent />
        </Suspense>
    );
}
