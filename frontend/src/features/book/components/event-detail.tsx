import { cn } from '@/utils/cn';
import { HiArrowLeft, HiOutlineChevronLeft, HiOutlineClock, HiOutlineDocumentText } from 'react-icons/hi2';
import { InfoLabel } from './info-label';
import { UpdatedDateBadge } from './updated-date-badge';

type PropsType = {
    workTitle: string;
    updatedAt: string;
    isDeleted: boolean;
    occurredTiming: string;
    content: string;
    onBack: () => void;
};

// 情報カードの値の文字（項目名より大きくして、値を主役にする）
const INFO_VALUE_CLASS = "break-words text-[17px] text-ink sm:text-xl";
// 情報カードの枠
const CARD_CLASS = "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/**
 * 出来事詳細（作品へ戻る・見出し・出来事の情報）
 */
export function EventDetail(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {/* 作品へ戻る（640px 未満は矢印だけにする） */}
            <div className="flex w-full items-center px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex min-w-0 items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label={`作品「${props.workTitle}」に戻る`}
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 shrink-0 sm:block" />
                    <span className="hidden truncate text-base sm:inline">
                        作品：{props.workTitle}
                    </span>
                </button>
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-8 pt-3 sm:px-6 sm:pt-4 lg:px-8">
                {/* 見出し・更新日（640px 未満は、更新日を見出しの下の行に置く） */}
                <div className="flex flex-col gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="min-w-0">
                            {/* 出来事には名前に当たる項目がないため、見出しは固定にする */}
                            <h1 className="break-words text-xl font-bold text-ink sm:text-3xl">
                                出来事
                            </h1>
                            <UpdatedDateBadge updatedAt={props.updatedAt} className="mt-2 hidden sm:inline-flex" />
                        </div>
                        {props.isDeleted && (
                            <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                                削除済み
                            </span>
                        )}
                    </div>
                    <UpdatedDateBadge updatedAt={props.updatedAt} className="sm:hidden" />
                </div>
                <div className="mt-10 flex flex-1 flex-col sm:mt-14">
                    {/* 出来事の情報（上の段は短い値、下の段は長くなりうる文章） */}
                    <div className={cn(CARD_CLASS, "p-5 sm:p-6")}>
                        <dl>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineClock}>発生タイミング</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.occurredTiming}</dd>
                            </div>
                        </dl>
                        {/* 内容（上の段が発生タイミングだけで短いため、内容の段に高さをとって釣り合わせる） */}
                        <dl className="mt-8 flex min-h-[120px] flex-col border-t border-line pt-6 sm:pt-5 md:min-h-[200px]">
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineDocumentText}>内容</InfoLabel>
                                {/* 入力した改行を保つ */}
                                <dd className={cn("mt-2.5 whitespace-pre-wrap sm:mt-2", INFO_VALUE_CLASS)}>{props.content}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    );
}
