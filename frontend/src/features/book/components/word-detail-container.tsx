import { Loading } from '@/components';
import { Suspense } from 'react';
import { useWordDetail } from '../hooks/use-word-detail';
import { WordDetail } from './word-detail';

/**
 * ワード詳細の値を組み立てて表示する
 */
function WordDetailContent() {
    // ワード詳細に表示する値と、操作のイベントハンドラ
    const props = useWordDetail();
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
