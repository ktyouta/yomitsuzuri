import { useEventDetailEdit } from '../hooks/use-event-detail-edit';
import { EventDetailEdit } from './event-detail-edit';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * 出来事詳細の編集モードの状態を組み立てて表示する
 */
export function EventDetailEditContainer(props: PropsType) {
    // 編集モードに表示する値と、操作のイベントハンドラ
    const edit = useEventDetailEdit({ onCancel: props.onCancel, onSaveSuccess: props.onSaveSuccess });
    return <EventDetailEdit {...edit} />;
}
