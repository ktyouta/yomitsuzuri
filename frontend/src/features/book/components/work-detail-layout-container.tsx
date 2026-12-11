import { Loading } from '@/components';
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useWorkDetail } from '../hooks/use-work-detail';
import { useWorkDetailMode } from '../hooks/use-work-detail-mode';
import { WorkDetailEditContainer } from './work-detail-edit-container';
import { WorkDetailLayout } from './work-detail-layout';

/**
 * 作品詳細の共通レイアウトの状態を組み立て、選択中のタブの内容（子ルート）を表示する
 * 編集モードの間は、共通レイアウト・タブの代わりに編集モードを表示する（URL は変えないため、終わると元のタブに戻る）
 */
function WorkDetailLayoutContent() {
    // 閲覧・編集モードと、切り替えの操作
    const { mode, startEdit, returnToView } = useWorkDetailMode();
    // 共通レイアウトに表示する値と、操作のイベントハンドラ
    const props = useWorkDetail();

    if (mode === 'edit') {
        return (
            <WorkDetailEditContainer
                onCancel={returnToView}
                onSaveSuccess={returnToView}
            />
        );
    }

    return (
        <WorkDetailLayout {...props} onStartEdit={startEdit}>
            <Outlet />
        </WorkDetailLayout>
    );
}

/**
 * 作品詳細画面（作品・アイコンの候補の取得中は Suspense の fallback を表示する）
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
