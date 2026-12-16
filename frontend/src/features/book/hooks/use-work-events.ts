import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useParams } from 'react-router-dom';
import { type EventListItemType, useEvents } from '../api/get-events';

// 出来事カードに表示する値（時系列順の値は、削除で欠番が出るため表示に使わない）
export type EventViewType = {
    id: string;
    // 未入力は null（カードに行ごと出さない）
    occurredTiming: string | null;
    content: string;
    isDeleted: boolean;
};

/**
 * 出来事を、出来事カードに表示する値にする
 * @param event 出来事一覧の1件
 * @returns 出来事カードに表示する値
 */
function toEventView(event: EventListItemType): EventViewType {
    return {
        id: event.id,
        occurredTiming: event.occurredTiming,
        content: event.content,
        isDeleted: event.deleteFlg,
    };
}

/**
 * 作品詳細の出来事タブの状態と操作をまとめる
 * @returns 出来事タブに表示する値と、操作のイベントハンドラ
 */
export function useWorkEvents() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appNavigate } = useAppNavigation();
    // 出来事の追加画面のパス（function 宣言の中では、上の workId の undefined の除外が型に効かないため、ここで組み立てる）
    const eventCreateHref = paths.eventCreate.getHref(workId);
    // 出来事一覧（取得中は呼び出し元で中断される）
    const events = useEvents(workId).data.data.list.map(toEventView);
    // 削除済みの出来事は時系列順を持たないため、時系列の線でつながず分けて表示する（一覧の並び順に頼らず、削除フラグで分ける）
    const activeEvents = events.filter((event) => !event.isDeleted);
    const deletedEvents = events.filter((event) => event.isDeleted);

    /**
     * 出来事の追加画面へ移動する
     */
    function addEvent() {
        appNavigate(eventCreateHref);
    }

    /**
     * 出来事の詳細へ移動する
     * @param eventId 出来事 ID
     */
    function selectEvent(eventId: string) {
        appNavigate(paths.eventDetail.getHref(eventId));
    }

    return {
        activeEvents,
        deletedEvents,
        onAddEvent: addEvent,
        onSelectEvent: selectEvent,
    };
}
