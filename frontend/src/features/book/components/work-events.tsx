import { Button } from '@/components';
import { cn } from '@/utils/cn';
import { HiOutlineArrowsUpDown, HiOutlineClock, HiOutlinePlus } from 'react-icons/hi2';
import { type EventViewType } from '../hooks/use-work-events';
import { WorkDetailTabEmpty } from './work-detail-tab-empty';
import { WorkEventCard } from './work-event-card';

type PropsType = {
    // 削除されていない出来事（時系列順）
    activeEvents: EventViewType[];
    // 削除済みの出来事（時系列順を持たないため、線でつながず末尾に並べる）
    deletedEvents: EventViewType[];
    // 並び替えボタンを出すか（削除されていない出来事が2件以上）
    isSortable: boolean;
    onStartSort: () => void;
    onAddEvent: () => void;
    onSelectEvent: (eventId: string) => void;
};

// 上の操作の行の丸いボタンの大きさ（4つのタブの追加ボタンと同じ）
const TOOLBAR_BUTTON_CLASS = "h-auto shrink-0 gap-1 rounded-full px-2.5 py-1 text-[13px] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[15px]";

/**
 * 作品詳細の出来事タブの閲覧モード（出来事の一覧・並び替えへの切り替え・追加。出来事を時系列順に縦線でつなぎ、削除済みの出来事は末尾に薄く表示する）
 */
export function WorkEvents(props: PropsType) {

    const hasEvents = props.activeEvents.length > 0 || props.deletedEvents.length > 0;

    return (
        <section>
            {/* 並び替え・出来事の追加（出来事が多くてもスクロールせずに押せるよう、一覧の上に置く。追加の見た目は書籍詳細の作品の追加と同じ） */}
            <div className="mb-4 sm:mb-6 flex justify-end gap-2">
                {/* 並び替え（追加より使う回数が少ないため、枠だけの控えめな見た目にする） */}
                {props.isSortable && (
                    <Button
                        variant="secondary"
                        onClick={props.onStartSort}
                        className={cn(TOOLBAR_BUTTON_CLASS, "text-ink-sub")}
                    >
                        <HiOutlineArrowsUpDown strokeWidth={2} className="size-3.5 sm:size-4" aria-hidden="true" />
                        並び替え
                    </Button>
                )}
                <Button
                    variant="secondary"
                    onClick={props.onAddEvent}
                    className={cn(TOOLBAR_BUTTON_CLASS, "border-tint bg-tint text-accent enabled:hover:bg-tint enabled:hover:brightness-95")}
                >
                    <HiOutlinePlus strokeWidth={2.5} className="size-3.5 sm:size-4" aria-hidden="true" />
                    出来事を追加
                </Button>
            </div>
            {hasEvents ? (
                <>
                    {/* 時系列（前後の出来事のカードを縦線でつなぐ） */}
                    {props.activeEvents.length > 0 && (
                        <ol>
                            {props.activeEvents.map((event, index) => (
                                <li key={event.id}>
                                    {index > 0 && (
                                        <div className="ml-6 h-7 w-0.5 bg-accent/30 sm:ml-8 sm:h-10" aria-hidden="true" />
                                    )}
                                    <WorkEventCard event={event} onSelect={props.onSelectEvent} />
                                </li>
                            ))}
                        </ol>
                    )}
                    {/* 削除済み（時系列の外のため、線でつながない） */}
                    {props.deletedEvents.length > 0 && (
                        <ul className="mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-4">
                            {props.deletedEvents.map((event) => (
                                <li key={event.id}>
                                    <WorkEventCard event={event} onSelect={props.onSelectEvent} />
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            ) : (
                <WorkDetailTabEmpty icon={HiOutlineClock} message="まだ出来事が登録されていません。" />
            )}
        </section>
    );
}
