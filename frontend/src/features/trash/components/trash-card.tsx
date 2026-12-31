import { cn } from "@/utils/cn";
import { HiOutlineArrowRight } from "react-icons/hi2";

type PropsType = {
    id: string;
    title: string;
    icon: string;
    readingStatusLabel: string | null;
    isReading: boolean;
    workCount: number;
    updatedAt: string;
    onSelect: (id: string) => void;
};

// 情報の札（枠線はカードの枠と同じ色、文字はテーマカラーにする。短い「未読」が小さくなりすぎないよう、最小の幅を持たせる）
const CHIP_CLASS = "min-w-[3.25rem] whitespace-nowrap rounded-full border border-line px-[9px] py-[3px] text-center font-medium text-brand/80 xl:min-w-16 xl:py-[5px]";

/**
 * ゴミ箱一覧のカード（1280px 未満は、タブレットでも2列に並ぶよう小さくする）
 */
export function TrashCard(props: PropsType) {

    return (
        <button
            type="button"
            onClick={() => props.onSelect(props.id)}
            className="flex w-full items-stretch gap-3 rounded-lg border border-line bg-surface p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:gap-5 sm:p-5 xl:gap-6 xl:p-6"
        >
            {/* アイコン */}
            <span
                className="flex size-[60px] shrink-0 items-center justify-center self-center rounded-md bg-tint text-[30px] leading-none sm:size-[70px] sm:text-[35px] xl:size-[88px] xl:text-[44px]"
                aria-hidden="true"
            >
                {props.icon}
            </span>

            {/* 書名と情報 */}
            <span className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <span className="break-words text-base font-semibold leading-normal text-ink xl:text-xl">
                    {props.title}
                </span>
                <span className="flex items-end justify-between gap-1 text-xs sm:gap-3 xl:text-sm">
                    <span className="flex min-w-0 flex-wrap items-center gap-1 sm:gap-2">
                        {props.readingStatusLabel && (
                            <span className={cn(CHIP_CLASS, props.isReading && "font-bold")}>
                                {props.readingStatusLabel}
                            </span>
                        )}
                        <span className={CHIP_CLASS}>{props.workCount}作品</span>
                        <span className={cn(CHIP_CLASS, "sm:px-[12px]")}>更新 {props.updatedAt}</span>
                    </span>
                    <HiOutlineArrowRight className="mb-1 size-4 shrink-0 text-brand xl:size-5" aria-hidden="true" />
                </span>
            </span>
        </button>
    );
}
