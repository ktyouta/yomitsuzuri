import { Loading } from '@/components';
import { Suspense } from 'react';
import { useCreateEvent } from '../hooks/use-create-event';
import { CreateEvent } from './create-event';

/**
 * 出来事の追加画面の状態を組み立てて表示する（作品の取得中は Suspense の fallback を表示する）
 */
function CreateEventContent() {
    // 追加画面に表示する値と、操作のイベントハンドラ
    const props = useCreateEvent();
    return <CreateEvent {...props} />;
}

/**
 * 出来事の追加画面
 */
export function CreateEventContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <CreateEventContent />
        </Suspense>
    );
}
