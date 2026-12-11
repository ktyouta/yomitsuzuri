import { cn } from '@/utils/cn';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import { type CharacterViewType } from '../hooks/use-work-characters';

type PropsType = {
    character: CharacterViewType;
    onSelect: (characterId: string) => void;
};

/**
 * 人物タブの人物カード（削除済みの人物は薄く表示する）
 */
export function WorkCharacterCard(props: PropsType) {

    const { character, onSelect } = props;

    return (
        <button
            type="button"
            onClick={() => onSelect(character.id)}
            className={cn(
                "flex w-full min-w-0 flex-col gap-1 rounded-lg border border-line bg-surface p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5",
                character.isDeleted && "opacity-50",
            )}
        >
            <span className="flex min-w-0 items-center justify-between gap-2">
                {/* スマホでの文字の大きさは作品カードの作品名と同じ */}
                <span className="break-words text-sm font-semibold text-ink sm:text-[17px]">
                    {character.name}
                </span>
                {/* 押すと人物の詳細に移ることを示す（削除済みは札を出す。作品カードと同じ） */}
                {character.isDeleted ? (
                    <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                        削除済み
                    </span>
                ) : (
                    <HiOutlineArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
                )}
            </span>
            {/* スマホでは名前と同じ大きさにならないよう、名前より一段小さくする */}
            {character.summary && (
                <span className="break-words text-xs text-ink-sub sm:text-base">
                    {character.summary}
                </span>
            )}
        </button>
    );
}
