import { HiOutlineDocumentText } from 'react-icons/hi2';

type PropsType = {
    memo: string;
};

/**
 * 作品詳細の概要タブ（メモ）
 */
export function WorkOverview(props: PropsType) {

    return (
        <section className="rounded-lg border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] md:min-h-[200px] sm:p-6">
            <h2 className="flex items-center gap-1.5 text-base font-semibold text-accent sm:text-lg">
                <HiOutlineDocumentText className="size-4 shrink-0 sm:size-5" aria-hidden="true" />
                メモ
            </h2>
            {props.memo ? (
                <p className="mt-2.5 whitespace-pre-wrap break-words text-base text-ink sm:mt-2 sm:text-[17px]">
                    {props.memo}
                </p>
            ) : (
                <p className="mt-2.5 text-base text-ink-sub sm:mt-2 sm:text-[17px]">
                    メモはありません
                </p>
            )}
        </section>
    );
}
