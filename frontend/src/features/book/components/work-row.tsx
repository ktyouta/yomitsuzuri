import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { type FieldArrayWithId } from 'react-hook-form';
import { HiOutlineBars3, HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi2';
import { type UpdateBookFormType } from '../types/update-book-request-type';

export type WorkFieldType = FieldArrayWithId<UpdateBookFormType, 'works', 'id'>;

type PropsType = {
    work: WorkFieldType;
    index: number;
    // アイコンが論理削除されているときに表示する絵文字
    defaultIcon: string;
    isFirst: boolean;
    isLast: boolean;
    moveWorkUp: (index: number) => void;
    moveWorkDown: (index: number) => void;
};

// 上下のボタンの見た目（普段は薄くし、行にホバー・操作中のときに濃くする。ホバーできない端末では常に濃くする）
const ROW_BUTTON_CLASS = "flex size-9 shrink-0 items-center justify-center rounded-md text-ink-sub opacity-40 transition-opacity hover:bg-canvas hover:text-ink group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 disabled:!opacity-20 disabled:hover:bg-transparent";

/**
 * 作品の並び替えの1行（つまみのドラッグ・上下ボタンで並び替える。作品名は書籍の更新では変えられないため表示だけ）
 */
export function WorkRow(props: PropsType) {

    const { work, index, defaultIcon, isFirst, isLast, moveWorkUp, moveWorkDown } = props;

    // ドラッグ中の見た目（位置・変形）だけを担当する。並び替え自体は呼び出し元の処理が行う
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: work.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className="group">
            <div className="flex items-center gap-2 rounded-lg border border-accent/30 bg-surface px-1 py-3 shadow-sm sm:gap-3 sm:border-2 sm:px-2 sm:py-4">
                <button
                    type="button"
                    className="flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-ink-sub opacity-40 transition-opacity hover:text-ink group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
                    aria-label="ドラッグして並び替え"
                    {...attributes}
                    {...listeners}
                >
                    <HiOutlineBars3 className="size-5" />
                </button>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tint text-xl leading-none sm:size-12 sm:text-2xl" aria-hidden="true">
                    {work.icon ?? defaultIcon}
                </span>
                <span className="min-w-0 flex-1 break-words px-1 text-base text-ink sm:text-[17px]">
                    {work.title}
                </span>
                <button
                    type="button"
                    className={ROW_BUTTON_CLASS}
                    aria-label="1つ上に移動"
                    disabled={isFirst}
                    onClick={() => moveWorkUp(index)}
                >
                    <HiOutlineChevronUp className="size-5" />
                </button>
                <button
                    type="button"
                    className={ROW_BUTTON_CLASS}
                    aria-label="1つ下に移動"
                    disabled={isLast}
                    onClick={() => moveWorkDown(index)}
                >
                    <HiOutlineChevronDown className="size-5" />
                </button>
            </div>
        </div>
    );
}
