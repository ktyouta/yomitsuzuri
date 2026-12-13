import { Loading } from '@/components';
import { Suspense } from 'react';
import { useCharacterDetail } from '../hooks/use-character-detail';
import { CharacterDetail } from './character-detail';
import { CharacterDetailEditContainer } from './character-detail-edit-container';

/**
 * 人物詳細の閲覧・編集モードを出し分けて表示する（URL は変えない）
 */
function CharacterDetailContent() {
    // 人物詳細に表示する値と、操作のイベントハンドラ（閲覧・編集モード・関係の操作を含む）
    const { mode, onReturnToView, ...props } = useCharacterDetail();

    if (mode === 'edit') {
        return (
            <CharacterDetailEditContainer
                onCancel={onReturnToView}
                onSaveSuccess={onReturnToView}
            />
        );
    }

    return <CharacterDetail {...props} />;
}

/**
 * 人物詳細画面（登場人物・性別の候補の取得中は Suspense の fallback を表示する）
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
