import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { getFormatDatetime } from '@/utils/date-util';
import { useParams } from 'react-router-dom';
import { useEvent } from '../api/get-event';
import { EMPTY_VALUE } from '../constants/empty-value';

/**
 * 出来事詳細の状態と操作をまとめる
 * @returns 出来事詳細に表示する値と、操作のイベントハンドラ
 */
export function useEventDetail() {

    const { eventId } = useParams();
    if (!eventId) {
        throw new Error('eventId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 出来事詳細（取得中は呼び出し元で中断される）
    const event = useEvent(eventId).data.data;
    // 履歴がないときに戻る先の出来事タブのパス（出来事詳細の URL には作品 ID が入らないため、取得した出来事の作品 ID から作る）
    const workEventsHref = paths.workEvents.getHref(event.workId);

    /**
     * 一つ前の画面へ戻る（履歴がない場合は出来事タブへ移る）
     */
    function goBack() {
        appGoBack(workEventsHref);
    }

    return {
        workTitle: event.workTitle,
        updatedAt: getFormatDatetime(new Date(event.updatedAt), 'yyyy/MM/dd'),
        isDeleted: event.deleteFlg,
        occurredTiming: event.occurredTiming ?? EMPTY_VALUE,
        content: event.content,
        onBack: goBack,
    };
}
