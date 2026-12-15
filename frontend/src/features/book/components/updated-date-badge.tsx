import { cn } from '@/utils/cn';
import { IoCalendarOutline } from 'react-icons/io5';

type PropsType = {
    updatedAt: string;
    className?: string;
};

/**
 * 更新日の表示（書籍詳細・作品詳細・ワード詳細の見出しで使う。テーマカラーに合わせた色にする）
 */
export function UpdatedDateBadge(props: PropsType) {
    return (
        <span className={cn("inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full bg-tint px-3 py-1.5 text-xs text-accent sm:text-base", props.className)}>
            <IoCalendarOutline className="size-4" aria-hidden="true" />
            更新日 {props.updatedAt}
        </span>
    );
}
