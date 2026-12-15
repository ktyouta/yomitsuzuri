import { useWordDetailEdit } from '../hooks/use-word-detail-edit';
import { WordDetailEdit } from './word-detail-edit';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * ワード詳細の編集モードの状態を組み立てて表示する
 */
export function WordDetailEditContainer(props: PropsType) {
    // 編集モードに表示する値と、操作のイベントハンドラ
    const edit = useWordDetailEdit({ onCancel: props.onCancel, onSaveSuccess: props.onSaveSuccess });
    return <WordDetailEdit {...edit} />;
}
