import { Loading } from '@/components';
import { Suspense } from 'react';
import { useWorkWords } from '../hooks/use-work-words';
import { WorkWords } from './work-words';

/**
 * 作品詳細のワードタブの状態を組み立てて表示する
 */
function WorkWordsContent() {
    // ワードタブに表示する値と、操作のイベントハンドラ
    const props = useWorkWords();
    return <WorkWords {...props} />;
}

/**
 * 作品詳細のワードタブ（一覧の取得中は、見出し・タブを残したままタブの中だけ読み込み中にする）
 */
export function WorkWordsContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <WorkWordsContent />
        </Suspense>
    );
}
