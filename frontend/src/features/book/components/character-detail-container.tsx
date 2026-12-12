import { Loading } from '@/components';
import { Suspense } from 'react';
import { useCharacterDetail } from '../hooks/use-character-detail';
import { CharacterDetail } from './character-detail';

/**
 * 人物詳細の状態を組み立てて表示する
 */
function CharacterDetailContent() {
    // 人物詳細に表示する値と、操作のイベントハンドラ
    const props = useCharacterDetail();
    return (
        <CharacterDetail
            {...props}
        />
    );
}

/**
 * 人物詳細画面（登場人物の取得中は Suspense の fallback を表示する）
 */
export function CharacterDetailContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <CharacterDetailContent />
        </Suspense>
    );
}
