import { HiOutlineArrowRight } from 'react-icons/hi2';
import { type ContentCopySourceViewType } from '../hooks/use-work-content-copy-dialog';

type PropsType = {
    source: ContentCopySourceViewType;
    onSelect: (source: ContentCopySourceViewType) => void;
};

/**
 * コピー元の作品一覧の行（どの書籍の作品か分かるよう、作品名の下に書籍名を添える）
 */
export function WorkContentCopySourceRow(props: PropsType) {

    const { source, onSelect } = props;

    return (
        <button
            type="button"
            onClick={() => onSelect(source)}
            className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-canvas sm:px-4"
        >
            <span
                className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tint text-xl leading-none"
                aria-hidden="true"
            >
                {source.icon}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="break-words text-base font-semibold text-ink">
                    {source.title}
                </span>
                <span className="break-words text-base text-ink-sub">
                    書籍：{source.bookTitle}
                </span>
            </span>
            <HiOutlineArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
        </button>
    );
}
