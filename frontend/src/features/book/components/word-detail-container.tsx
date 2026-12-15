import { Loading } from '@/components';
import { Suspense } from 'react';
import { useWordDetail } from '../hooks/use-word-detail';
import { WordDetail } from './word-detail';
import { WordDetailEditContainer } from './word-detail-edit-container';

/**
 * ワード詳細の閲覧・編集モードを出し分けて表示する（URL は変えない）
 */
function WordDetailContent() {
    // ワード詳細に表示する値と、操作のイベントハンドラ（閲覧・編集モードを含む）
    const { mode, onReturnToView, ...props } = useWordDetail();

    if (mode === 'edit') {
        return (
            <WordDetailEditContainer
                onCancel={onReturnToView}
                onSaveSuccess={onReturnToView}
            />
        );
    }

    return <WordDetail {...props} />;
}

/**
 * ワード詳細（取得中は読み込み中を表示する）
 */
export function WordDetailContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <WordDetailContent />
        </Suspense>
    );
}
