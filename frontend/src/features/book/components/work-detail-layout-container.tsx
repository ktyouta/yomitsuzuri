import { Loading } from '@/components';
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useWorkDetail } from '../hooks/use-work-detail';
import { WorkDetailLayout } from './work-detail-layout';

/**
 * 作品詳細の共通レイアウトの状態を組み立て、選択中のタブの内容（子ルート）を表示する
 */
function WorkDetailLayoutContent() {
    // 共通レイアウトに表示する値と、操作のイベントハンドラ
    const props = useWorkDetail();
    return (
        <WorkDetailLayout {...props}>
            <Outlet />
        </WorkDetailLayout>
    );
}

/**
 * 作品詳細画面（作品の取得中は Suspense の fallback を表示する）
 */
export function WorkDetailLayoutContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <WorkDetailLayoutContent />
        </Suspense>
    );
}
