import { useWorkEventsSort } from '../hooks/use-work-events-sort';
import { WorkEventsSort } from './work-events-sort';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * 出来事タブの並び替えモードの状態を組み立てて表示する
 */
export function WorkEventsSortContainer(props: PropsType) {
    // 並び替えモードに表示する値と、操作のイベントハンドラ
    const sort = useWorkEventsSort({ onCancel: props.onCancel, onSaveSuccess: props.onSaveSuccess });
    return <WorkEventsSort {...sort} />;
}
