import { type TrashWorkViewType } from '../hooks/use-trash-detail';

type PropsType = {
    work: TrashWorkViewType;
};

/**
 * ゴミ箱の書籍の詳細の作品の行（作品の画面には移らないため、押せない行にする。枠・アイコン・文字は書籍詳細の作品カードと同じ）
 */
export function TrashWorkItem(props: PropsType) {

    const { work } = props;

    return (
        <li className="flex w-full items-center gap-3 rounded-lg border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:gap-4 sm:p-6">
            <span
                className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tint text-xl leading-none sm:size-12 sm:text-2xl"
                aria-hidden="true"
            >
                {work.icon}
            </span>
            <span className="min-w-0 flex-1 break-words text-sm font-semibold text-ink sm:text-[17px]">
                {work.title}
            </span>
        </li>
    );
}
