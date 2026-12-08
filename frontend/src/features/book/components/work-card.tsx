import { cn } from '@/utils/cn';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import { type WorkViewType } from '../hooks/use-book-detail-view';

type PropsType = {
    work: WorkViewType;
    onSelect: (workId: string) => void;
};

/**
 * 書籍詳細（閲覧モード）の作品カード（削除済みの作品は薄く表示する）
 */
export function WorkCard(props: PropsType) {

    const { work, onSelect } = props;

    return (
        <button
            type="button"
            onClick={() => onSelect(work.id)}
            className={cn(
                "flex w-full items-center gap-3 rounded-lg border border-line bg-surface p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:gap-4 sm:p-6",
                work.isDeleted && "opacity-50",
            )}
        >
            <span
                className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tint text-xl leading-none sm:size-12 sm:text-2xl"
                aria-hidden="true"
            >
                {work.icon}
            </span>
            <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <span className="break-words text-sm font-semibold text-ink sm:text-[17px]">
                    {work.title}
                </span>
                {work.isDeleted ? (
                    <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                        削除済み
                    </span>
                ) : (
                    <HiOutlineArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
                )}
            </span>
        </button>
    );
}
