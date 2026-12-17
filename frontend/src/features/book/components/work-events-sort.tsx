import { Button, ErrorAlert, LoadingOverlay } from '@/components';
import { closestCenter, DndContext, type DragEndEvent, type SensorDescriptor, type SensorOptions } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { type EventViewType } from '../hooks/use-work-events';
import { WorkEventSortRow } from './work-event-sort-row';

type PropsType = {
    // 並び替え中の、削除されていない出来事（上から時系列順）
    events: EventViewType[];
    errMessage: string;
    isLoading: boolean;
    sensors: SensorDescriptor<SensorOptions>[];
    onDragEnd: (event: DragEndEvent) => void;
    onMoveUp: (index: number) => void;
    onMoveDown: (index: number) => void;
    onCancel: () => void;
    onSave: () => void;
};

// 下部のボタンの大きさ（書籍の編集と同じ）
const FOOTER_BUTTON_CLASS = "px-8";

/**
 * 作品詳細の出来事タブの並び替えモード（削除されていない出来事だけを、つまみのドラッグ・上下ボタンで並べ替えて保存する）
 */
export function WorkEventsSort(props: PropsType) {

    return (
        <section>
            {props.isLoading && <LoadingOverlay />}
            {/* 並び替え中であることを示す（閲覧モードの操作の行と同じ高さの位置に置く） */}
            <h2 className="mb-4 text-lg font-semibold text-ink sm:mb-6">
                出来事の並び替え
            </h2>

            {props.errMessage && (
                <ErrorAlert className="mb-4">
                    <p>{props.errMessage}</p>
                </ErrorAlert>
            )}

            {/* 削除済みの出来事は時系列順を持たず並び替えの対象外のため、出さない */}
            <DndContext sensors={props.sensors} collisionDetection={closestCenter} onDragEnd={props.onDragEnd}>
                <SortableContext items={props.events.map((event) => event.id)} strategy={verticalListSortingStrategy}>
                    {/* 行の間隔は、モードを切り替えても位置がずれないよう、閲覧モードのカードをつなぐ縦線の長さと同じにする */}
                    <ol className="flex flex-col gap-7 sm:gap-10">
                        {props.events.map((event, index) => (
                            <WorkEventSortRow
                                key={event.id}
                                event={event}
                                index={index}
                                isFirst={index === 0}
                                isLast={index === props.events.length - 1}
                                onMoveUp={props.onMoveUp}
                                onMoveDown={props.onMoveDown}
                            />
                        ))}
                    </ol>
                </SortableContext>
            </DndContext>

            <div className="mt-6 flex justify-end gap-3 sm:mt-8">
                <Button variant="secondary" onClick={props.onCancel} className={FOOTER_BUTTON_CLASS}>
                    キャンセル
                </Button>
                <Button variant="primary" onClick={props.onSave} className={FOOTER_BUTTON_CLASS}>
                    保存
                </Button>
            </div>
        </section>
    );
}
