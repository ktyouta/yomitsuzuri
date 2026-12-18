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

/**
 * ゴミ箱一覧のカード（1280px 未満は、タブレットでも2列に並ぶよう小さくする）
 */
export function TrashCard(props: PropsType) {

    return (
        <button
            type="button"
            onClick={() => props.onSelect(props.id)}
            className="flex w-full items-stretch gap-5 rounded-lg border border-line bg-surface p-5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] xl:gap-6 xl:p-6"
        >
            {/* アイコン */}
            <span
                className="flex size-[70px] shrink-0 items-center justify-center self-center rounded-md bg-tint text-[35px] leading-none xl:size-[88px] xl:text-[44px]"
                aria-hidden="true"
            >
                {props.icon}
            </span>

            {/* 書名と情報 */}
            <span className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <span className="break-words text-base font-semibold leading-normal text-ink xl:text-xl">
                    {props.title}
                </span>
                <span className="flex flex-wrap items-center justify-between gap-2 text-xs xl:text-sm">
                    <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-sub">
                        {props.readingStatusLabel && (
                            <span className={cn(props.isReading && "font-bold text-accent")}>
                                {props.readingStatusLabel}
                            </span>
                        )}
                        <span>{props.workCount}作品</span>
                        <span>{props.updatedAt}</span>
                    </span>
                    <span className="flex items-center gap-1 font-medium text-accent">
                        詳細を見る
                        <HiOutlineArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                </span>
            </span>
        </button>
    );
}
