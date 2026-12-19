import { Loading } from '@/components';
import { ReactFlowProvider } from '@xyflow/react';
import { Suspense } from 'react';
import { useCharacterRelationGraph } from '../hooks/use-character-relation-graph';
import { CharacterRelationGraph } from './character-relation-graph';

/**
 * 人物相関図の画面の状態を組み立てて表示する（作品・人物・関係の取得中は Suspense の fallback を表示する）
 */
function CharacterRelationGraphContent() {
    // 相関図の画面に表示する値と、操作のイベントハンドラ
    const props = useCharacterRelationGraph();
    return <CharacterRelationGraph {...props} />;
}

/**
 * 人物相関図の画面（拡大・縮小などの操作が図の状態を使うため、画面の状態を組み立てる部品ごと図の Provider で包む）
 */
export function CharacterRelationGraphContainer() {
    return (
        <ReactFlowProvider>
            <Suspense
                fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
            >
                <CharacterRelationGraphContent />
            </Suspense>
        </ReactFlowProvider>
    );
}
