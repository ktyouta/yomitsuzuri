import { Button } from '@/components';
import { HiOutlineBookmark, HiOutlinePlus } from 'react-icons/hi2';
import { type WordViewType } from '../hooks/use-work-words';
import { WorkDetailTabEmpty } from './work-detail-tab-empty';
import { WorkWordCard } from './work-word-card';

type PropsType = {
    words: WordViewType[];
    onAddWord: () => void;
    onSelectWord: (wordId: string) => void;
};

/**
 * 作品詳細のワードタブ（ワードの一覧と追加。削除済みのワードは末尾に薄く表示する）
 */
export function WorkWords(props: PropsType) {

    return (
        <section>
            {/* ワードの追加（ワードが多くてもスクロールせずに押せるよう、一覧の上に置く。見た目は書籍詳細の作品の追加と同じ） */}
            <div className="mb-4 sm:mb-6 flex justify-end">
                <Button
                    variant="secondary"
                    onClick={props.onAddWord}
                    className="h-auto shrink-0 gap-1 rounded-full border-tint bg-tint px-2.5 py-1 text-[13px] text-accent enabled:hover:bg-tint enabled:hover:brightness-95 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[15px]"
                >
                    <HiOutlinePlus strokeWidth={2.5} className="size-3.5 sm:size-4" aria-hidden="true" />
                    ワードを追加
                </Button>
            </div>
            {props.words.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {props.words.map((word) => (
                        <WorkWordCard
                            key={word.id}
                            word={word}
                            onSelect={props.onSelectWord}
                        />
                    ))}
                </div>
            ) : (
                <WorkDetailTabEmpty icon={HiOutlineBookmark} message="まだワードが登録されていません。" />
            )}
        </section>
    );
}
