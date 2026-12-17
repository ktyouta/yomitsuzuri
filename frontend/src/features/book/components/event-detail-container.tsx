import { Loading } from '@/components';
import { Suspense } from 'react';
import { useEventDetail } from '../hooks/use-event-detail';
import { EventDetail } from './event-detail';
import { EventDetailEditContainer } from './event-detail-edit-container';

/**
 * 出来事詳細の閲覧・編集モードを出し分けて表示する（URL は変えない）
 */
function EventDetailContent() {
    // 出来事詳細に表示する値と、操作のイベントハンドラ（閲覧・編集モードを含む）
    const { mode, onReturnToView, ...props } = useEventDetail();

    if (mode === 'edit') {
        return (
            <EventDetailEditContainer
                onCancel={onReturnToView}
                onSaveSuccess={onReturnToView}
            />
        );
    }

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
