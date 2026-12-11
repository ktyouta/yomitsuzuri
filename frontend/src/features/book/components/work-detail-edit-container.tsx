import { useWorkDetailEdit } from '../hooks/use-work-detail-edit';
import { WorkDetailEdit } from './work-detail-edit';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * 作品詳細の編集モードの状態を組み立てて表示する
 */
export function WorkDetailEditContainer(props: PropsType) {
    // 編集モードに表示する値と、操作のイベントハンドラ
    const edit = useWorkDetailEdit({ onCancel: props.onCancel, onSaveSuccess: props.onSaveSuccess });
    return <WorkDetailEdit {...edit} />;
}
