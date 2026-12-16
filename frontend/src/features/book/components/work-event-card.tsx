import { cn } from '@/utils/cn';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import { type EventViewType } from '../hooks/use-work-events';

type PropsType = {
    event: EventViewType;
    onSelect: (eventId: string) => void;
};

/**
 * 出来事タブの出来事カード（内容は2行まで表示して省略する。削除済みの出来事は薄く表示する）
 */
export function WorkEventCard(props: PropsType) {

    const { event, onSelect } = props;

    return (
        <button
            type="button"
            onClick={() => onSelect(event.id)}
            className={cn(
                "flex w-full min-w-0 items-center gap-3 rounded-lg border border-line bg-surface p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5",
                event.isDeleted && "opacity-50",
            )}
        >
            <span className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3">
                {/* 発生タイミングは時系列を追うときの手がかりのため太字にし、内容より目立ちすぎないよう薄い色にする。未入力なら行ごと出さない */}
                {event.occurredTiming !== null && (
                    <span className="break-words text-sm font-semibold text-ink sm:text-[17px]">
                        {event.occurredTiming}
                    </span>
                )}
                {/* 内容は最大 2000 文字のため、一覧で流れを追えるよう2行で省略する（全文は出来事詳細で読む）。入力した改行は保つ。2行の文章を太字にすると重いため、太さは普通にする */}
                <span className="line-clamp-2 whitespace-pre-wrap break-words text-sm text-ink sm:text-[17px]">
                    {event.content}
                </span>
            </span>
            {/* 押すと出来事の詳細に移ることを示す（削除済みは札を出す。カードの縦の中央に置く） */}
            {event.isDeleted ? (
                <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                    削除済み
                </span>
            ) : (
                <HiOutlineArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
            )}
        </button>
    );
}
