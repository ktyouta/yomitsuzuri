import { cn } from '@/utils/cn';
import { HiOutlineArrowRight, HiOutlineBookOpen } from 'react-icons/hi2';
import { type WordViewType } from '../hooks/use-work-words';

type PropsType = {
    word: WordViewType;
    onSelect: (wordId: string) => void;
};

/**
 * ワードタブのワードカード（削除済みのワードは薄く表示する）
 */
export function WorkWordCard(props: PropsType) {

    const { word, onSelect } = props;

    return (
        <button
            type="button"
            onClick={() => onSelect(word.id)}
            className={cn(
                "flex w-full min-w-0 items-center gap-3 rounded-lg border border-line bg-surface p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5",
                word.isDeleted && "opacity-50",
            )}
        >
            <span className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-4">
                {/* スマホでの文字の大きさは作品カードの作品名と同じ */}
                <span className="break-words text-sm font-semibold text-ink sm:text-[17px]">
                    {word.text}
                </span>
                {/* ページは、数字だけでは何の値か分からないため、アイコンと項目名を添える。未入力なら出さない */}
                {word.page !== null && (
                    <span className="flex min-w-0 items-center text-xs sm:text-base">
                        {/* アイコンと項目名は同じ薄い色でひとまとまりにし、値を濃くして主役にする */}
                        <span className="flex shrink-0 items-center gap-0.5 text-ink-sub">
                            <HiOutlineBookOpen className="size-4 shrink-0 sm:size-[18px]" aria-hidden="true" />
                            ページ：
                        </span>
                        <span className="break-words text-ink">{word.page}</span>
                    </span>
                )}
            </span>
            {/* 押すとワードの詳細に移ることを示す（削除済みは札を出す。作品カードと同じく、カードの縦の中央に置く） */}
            {word.isDeleted ? (
                <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                    削除済み
                </span>
            ) : (
                <HiOutlineArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
            )}
        </button>
    );
}
