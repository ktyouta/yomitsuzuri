import { LoadingOverlay } from '@/components';
import { Suspense } from 'react';
import { type CharacterRelationDialogTargetType, useCharacterRelationDialog } from '../hooks/use-character-relation-dialog';
import { CharacterRelationDialog } from './character-relation-dialog';

type PropsType = {
    workId: string;
    target: CharacterRelationDialogTargetType;
    onSaved: () => void;
    onClose: () => void;
};

/**
 * 登場人物関係の追加・編集ダイアログの状態を組み立てて表示する
 */
function CharacterRelationDialogContent(props: PropsType) {
    // ダイアログに表示する値と、操作のイベントハンドラ
    const dialog = useCharacterRelationDialog(props);
    return <CharacterRelationDialog {...dialog} />;
}

/**
 * 登場人物関係の追加・編集ダイアログ（開いている間だけ表示する。人物の候補の取得中は、画面全体ではなく読み込み中の表示を重ねる）
 */
export function CharacterRelationDialogContainer(props: PropsType) {
    return (
        <Suspense fallback={<LoadingOverlay />}>
            <CharacterRelationDialogContent {...props} />
        </Suspense>
    );
}
