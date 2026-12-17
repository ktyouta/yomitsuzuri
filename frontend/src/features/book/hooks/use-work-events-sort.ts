import { KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useEvents } from '../api/get-events';
import { eventKeys } from '../api/query-key';
import { useUpdateEventOrderMutation } from '../api/update-event-order';
import { toUpdateEventOrderRequestBody } from '../types/update-event-order-request-type';
import { toEventView } from './use-work-events';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * 出来事タブの並び替えモードの状態と操作をまとめる
 * @param props キャンセル・保存の成功時の処理
 * @returns 並び替えモードに表示する値と、操作のイベントハンドラ
 */
export function useWorkEventsSort(props: PropsType) {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    const queryClient = useQueryClient();
    // 閲覧モードで取得済みの出来事一覧
    const eventList = useEvents(workId).data.data.list;
    // 並び替え中の出来事（保存するまで画面の中だけで並びを変える。開いたときの、削除されていない出来事の並びから始める）
    const [sortedEvents, setSortedEvents] = useState(() => eventList.map(toEventView).filter((event) => !event.isDeleted));
    // 画面上部に出すエラーメッセージ
    const [errMessage, setErrMessage] = useState(``);
    // ドラッグの操作（キーボードでも並び替えられるようにする）
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );
    // 並び順の更新リクエスト
    const updateOrderMutation = useUpdateEventOrderMutation({
        workId,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: eventKeys.list(workId) });
            toast.success(data.message);
            props.onSaveSuccess();
        },
        onError: (message, isConflict) => {
            // 別の画面で出来事が足された・削除された場合は、キャンセルで戻ったときに最新の一覧を出すため取り直す
            if (isConflict) {
                queryClient.invalidateQueries({ queryKey: eventKeys.list(workId) });
            }
            setErrMessage(message);
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    /**
     * 出来事を1つ上に移動する
     * @param index 移動する出来事の位置
     */
    function moveUp(index: number) {
        setSortedEvents((events) => {
            if (index <= 0) {
                return events;
            }
            return arrayMove(events, index, index - 1);
        });
    }

    /**
     * 出来事を1つ下に移動する
     * @param index 移動する出来事の位置
     */
    function moveDown(index: number) {
        setSortedEvents((events) => {
            if (index >= events.length - 1) {
                return events;
            }
            return arrayMove(events, index, index + 1);
        });
    }

    /**
     * ドラッグで出来事を並び替える
     * @param event ドラッグの終了イベント
     */
    function dragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (!over || active.id === over.id) {
            return;
        }
        setSortedEvents((events) => {
            const oldIndex = events.findIndex((e) => e.id === active.id);
            const newIndex = events.findIndex((e) => e.id === over.id);
            if (oldIndex === -1 || newIndex === -1) {
                return events;
            }
            return arrayMove(events, oldIndex, newIndex);
        });
    }

    /**
     * 並び順を保存する（前回の保存のエラーは消す）
     */
    function save() {
        setErrMessage(``);
        updateOrderMutation.mutate(toUpdateEventOrderRequestBody(sortedEvents.map((event) => event.id)));
    }

    return {
        events: sortedEvents,
        errMessage,
        isLoading: updateOrderMutation.isPending,
        sensors,
        onDragEnd: dragEnd,
        onMoveUp: moveUp,
        onMoveDown: moveDown,
        onCancel: props.onCancel,
        onSave: save,
    };
}
