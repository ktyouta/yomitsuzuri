import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { HiOutlineBars3, HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi2';
import { type EventViewType } from '../hooks/use-work-events';

type PropsType = {
    event: EventViewType;
    index: number;
    isFirst: boolean;
    isLast: boolean;
    onMoveUp: (index: number) => void;
    onMoveDown: (index: number) => void;
};

// つまみ・上下ボタンの見た目（作品の並び替えの行と同じ。普段は薄くし、行にホバー・操作中のときに濃くする。ホバーできない端末では常に濃くする）
const ROW_BUTTON_CLASS = "flex size-9 shrink-0 items-center justify-center rounded-md text-ink-sub opacity-40 transition-opacity hover:bg-canvas hover:text-ink group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 disabled:!opacity-20 disabled:hover:bg-transparent";

/**
 * 出来事の並び替えの1行（つまみのドラッグ・上下ボタンで並び替える。操作の見た目は作品の並び替えの行、上下の余白は出来事カードと同じ）
 */
export function WorkEventSortRow(props: PropsType) {

    const { event, index, isFirst, isLast, onMoveUp, onMoveDown } = props;

    // ドラッグ中の見た目（位置・変形）だけを担当する。並び替え自体は呼び出し元の処理が行う
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: event.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <li ref={setNodeRef} style={style} className="group">
            {/* 上下の余白は、モードを切り替えても行の高さが変わらないよう、閲覧モードの出来事カードと同じにする */}
            <div className="flex items-center gap-2 rounded-lg border border-accent/30 bg-surface px-1 py-4 shadow-sm sm:gap-3 sm:border-2 sm:px-2 sm:py-5">
                <button
                    type="button"
                    className="flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-ink-sub opacity-40 transition-opacity hover:text-ink group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
                    aria-label="ドラッグして並び替え"
                    {...attributes}
                    {...listeners}
                >
                    <HiOutlineBars3 className="size-5" />
                </button>
                {/* 順番を判断できるよう、出来事カードと同じく発生タイミングと内容（2行まで）を出す */}
                <span className="flex min-w-0 flex-1 flex-col gap-1 px-1 sm:gap-2">
                    {event.occurredTiming !== null && (
                        <span className="break-words text-sm font-semibold text-ink sm:text-[17px]">
                            {event.occurredTiming}
                        </span>
                    )}
                    <span className="line-clamp-2 whitespace-pre-wrap break-words text-sm text-ink sm:text-[17px]">
                        {event.content}
                    </span>
                </span>
                <button
                    type="button"
                    className={ROW_BUTTON_CLASS}
                    aria-label="1つ上に移動"
                    disabled={isFirst}
                    onClick={() => onMoveUp(index)}
                >
                    <HiOutlineChevronUp className="size-5" />
                </button>
                <button
                    type="button"
                    className={ROW_BUTTON_CLASS}
                    aria-label="1つ下に移動"
                    disabled={isLast}
                    onClick={() => onMoveDown(index)}
                >
                    <HiOutlineChevronDown className="size-5" />
                </button>
            </div>
        </li>
    );
}
