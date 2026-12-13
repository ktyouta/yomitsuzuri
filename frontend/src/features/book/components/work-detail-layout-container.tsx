import { Loading } from '@/components';
import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useWorkDetail } from '../hooks/use-work-detail';
import { WorkDetailEditContainer } from './work-detail-edit-container';
import { WorkDetailLayout } from './work-detail-layout';
import { WorkOverviewContainer } from './work-overview-container';

type ModeType = 'view' | 'edit';

/**
 * 作品詳細の共通レイアウトの状態を組み立て、選択中のタブの内容（子ルート）を表示する
 * 編集モードの間は、共通レイアウト・タブの代わりに編集モードを表示する（URL は変えないため、終わると元のタブに戻る）
 */
function WorkDetailLayoutContent() {
    // 閲覧・編集モード
    const [mode, setMode] = useState<ModeType>('view');
    // 共通レイアウトに表示する値と、操作のイベントハンドラ
    const props = useWorkDetail();

    /**
     * 編集モードへ切り替える
     */
    function startEdit() {
        setMode('edit');
    }

    /**
     * 閲覧モードへ戻す（編集のキャンセル・保存の成功のどちらからも呼ばれる）
     */
    function returnToView() {
        setMode('view');
    }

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
            {/* 削除済みの作品はタブを出さないため、どのタブの URL を開いても概要を表示する（人物等の一覧 API は削除済みの作品で 404 を返す） */}
            {props.isDeleted ? <WorkOverviewContainer /> : <Outlet />}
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
