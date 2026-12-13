import { Loading } from '@/components';
import { Suspense } from 'react';
import { useWorkRelations } from '../hooks/use-work-relations';
import { WorkRelations } from './work-relations';

/**
 * 作品詳細の関係タブの状態を組み立てて表示する
 */
function WorkRelationsContent() {
    // 関係タブに表示する値と、操作のイベントハンドラ
    const props = useWorkRelations();
    return <WorkRelations {...props} />;
}

/**
 * 作品詳細の関係タブ（一覧の取得中は、見出し・タブを残したままタブの中だけ読み込み中にする）
 */
export function WorkRelationsContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <WorkRelationsContent />
        </Suspense>
    );
}
