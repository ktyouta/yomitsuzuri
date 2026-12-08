import { Dialog } from '@/components';

type PropsType = {
    isOpen: boolean;
    onClose: () => void;
    tags: string[];
};

/**
 * タグの表示ダイアログ（タグは押せないため、外せるタグと同じ見た目で × を出さずに並べる）
 */
export function TagViewDialog(props: PropsType) {

    const { isOpen, onClose, tags } = props;

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            title="タグ"
            size="large"
        >
            <div className="min-h-[14rem]">
                {tags.length > 0 ? (
                    <ul className="flex flex-wrap gap-2">
                        {tags.map((tagName) => (
                            <li
                                key={tagName}
                                className="inline-flex h-9 max-w-full items-center rounded-md border border-line bg-surface px-4 text-[15px] text-ink"
                            >
                                <span className="truncate">{tagName}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-base text-ink">タグはありません</p>
                )}
            </div>
        </Dialog>
    );
}
