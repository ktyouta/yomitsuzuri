import { Loading } from '@/components';
import { Suspense } from 'react';
import { useWorkEvents } from '../hooks/use-work-events';
import { WorkEvents } from './work-events';

/**
 * 作品詳細の出来事タブの状態を組み立てて表示する
 */
function WorkEventsContent() {
    // 出来事タブに表示する値と、操作のイベントハンドラ
    const props = useWorkEvents();
    return <WorkEvents {...props} />;
}

/**
 * 作品詳細の出来事タブ（一覧の取得中は、見出し・タブを残したままタブの中だけ読み込み中にする）
 */
export function WorkEventsContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <WorkEventsContent />
        </Suspense>
    );
}
