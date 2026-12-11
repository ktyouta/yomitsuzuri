import { Loading } from '@/components';
import { Suspense } from 'react';
import { useWorkCharacters } from '../hooks/use-work-characters';
import { WorkCharacters } from './work-characters';

/**
 * 作品詳細の人物タブの状態を組み立てて表示する
 */
function WorkCharactersContent() {
    // 人物タブに表示する値と、操作のイベントハンドラ
    const props = useWorkCharacters();
    return <WorkCharacters {...props} />;
}

/**
 * 作品詳細の人物タブ（一覧の取得中は、見出し・タブを残したままタブの中だけ読み込み中にする）
 */
export function WorkCharactersContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <WorkCharactersContent />
        </Suspense>
    );
}
