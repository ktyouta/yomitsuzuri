import { useCharacterDetailEdit } from '../hooks/use-character-detail-edit';
import { CharacterDetailEdit } from './character-detail-edit';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * 人物詳細の編集モードの状態を組み立てて表示する
 */
export function CharacterDetailEditContainer(props: PropsType) {
    // 編集モードに表示する値と、操作のイベントハンドラ
    const edit = useCharacterDetailEdit({ onCancel: props.onCancel, onSaveSuccess: props.onSaveSuccess });
    return <CharacterDetailEdit {...edit} />;
}
