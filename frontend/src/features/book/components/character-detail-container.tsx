import { Loading } from '@/components';
import { Suspense, useState } from 'react';
import { useCharacterDetail } from '../hooks/use-character-detail';
import { CharacterDetail } from './character-detail';
import { CharacterDetailEditContainer } from './character-detail-edit-container';

type ModeType = 'view' | 'edit';

/**
 * 人物詳細の閲覧・編集モードを切り替えて表示する（URL は変えない）
 */
function CharacterDetailContent() {
    // 閲覧・編集モード
    const [mode, setMode] = useState<ModeType>('view');
    // 人物詳細に表示する値と、操作のイベントハンドラ
    const props = useCharacterDetail();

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
            <CharacterDetailEditContainer
                onCancel={returnToView}
                onSaveSuccess={returnToView}
            />
        );
    }

    return (
        <CharacterDetail
            {...props}
            onStartEdit={startEdit}
        />
    );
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
