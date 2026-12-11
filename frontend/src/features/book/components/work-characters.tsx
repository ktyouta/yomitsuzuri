import { Button } from '@/components';
import { HiOutlinePlus, HiOutlineUser } from 'react-icons/hi2';
import { type CharacterViewType } from '../hooks/use-work-characters';
import { WorkCharacterCard } from './work-character-card';

type PropsType = {
    characters: CharacterViewType[];
    onAddCharacter: () => void;
    onSelectCharacter: (characterId: string) => void;
};

/**
 * 作品詳細の人物タブ（人物の一覧と追加。削除済みの人物は末尾に薄く表示する）
 */
export function WorkCharacters(props: PropsType) {

    return (
        <section>
            {/* 人物の追加（人物が多くてもスクロールせずに押せるよう、一覧の上に置く。見た目は書籍詳細の作品の追加と同じ） */}
            <div className="mb-4 flex justify-end">
                <Button
                    variant="secondary"
                    onClick={props.onAddCharacter}
                    className="h-auto shrink-0 gap-1 rounded-full border-tint bg-tint px-2.5 py-1 text-[13px] text-accent enabled:hover:bg-tint enabled:hover:brightness-95 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[15px]"
                >
                    <HiOutlinePlus strokeWidth={2.5} className="size-3.5 sm:size-4" aria-hidden="true" />
                    人物を追加
                </Button>
            </div>
            {props.characters.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {props.characters.map((character) => (
                        <WorkCharacterCard
                            key={character.id}
                            character={character}
                            onSelect={props.onSelectCharacter}
                        />
                    ))}
                </div>
            ) : (
                // 一覧が空であることは、書籍一覧の空の表示と同じ形で示す
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                    <HiOutlineUser className="size-10 text-accent sm:size-16" aria-hidden="true" />
                    <p className="text-base font-bold text-ink sm:text-xl">
                        まだ人物が登録されていません。
                    </p>
                </div>
            )}
        </section>
    );
}
