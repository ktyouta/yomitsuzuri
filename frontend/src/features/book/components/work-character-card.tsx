import { cn } from '@/utils/cn';
import { type IconType } from 'react-icons';
import { HiOutlineArrowRight, HiOutlineBriefcase, HiOutlineCake } from 'react-icons/hi2';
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
    // 職業・年齢のどちらかがあるか（なければ、名前だけをアイコンの縦の中央に置く）
    const hasMeta = character.occupation !== null || character.age !== null;

    return (
        <button
            type="button"
            onClick={() => onSelect(character.id)}
            className={cn(
                "flex w-full min-w-0 items-center gap-3 rounded-lg border border-line bg-surface p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:gap-4 sm:p-5",
                character.isDeleted && "opacity-50",
            )}
        >
            {/* 名前と職業・年齢がアイコンの上下からはみ出さないよう、アイコンの上端と下端にそろえる（書籍カードと同じ。隣のカードに合わせてカードが伸びても広がらないよう、アイコンと文字だけをまとめる） */}
            <span className="flex min-w-0 flex-1 items-stretch gap-3 sm:gap-4">
                <span
                    className="flex size-11 shrink-0 items-center justify-center self-center rounded-md bg-tint text-[22px] leading-none sm:size-16 sm:text-[32px]"
                    aria-hidden="true"
                >
                    {character.icon}
                </span>
                <span className={cn("flex min-w-0 flex-1 flex-col gap-1 sm:gap-3", hasMeta ? "justify-between" : "justify-center")}>
                    {/* スマホでの文字の大きさは作品カードの作品名と同じ */}
                    <span className="break-words text-sm font-semibold text-ink sm:text-[17px]">
                        {character.name}
                    </span>
                    {/* 職業・年齢は、値だけでは何の項目か分からないため、人物詳細の項目名と同じアイコンと項目名を添える。未設定の項目は出さない */}
                    {hasMeta && (
                        <span className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-base">
                            {character.occupation !== null && (
                                <CharacterMeta icon={HiOutlineBriefcase} label="職業" value={character.occupation} />
                            )}
                            {character.age !== null && (
                                <CharacterMeta icon={HiOutlineCake} label="年齢" value={character.age} />
                            )}
                        </span>
                    )}
                </span>
            </span>
            {/* 押すと人物の詳細に移ることを示す（削除済みは札を出す。作品カードと同じく、カードの縦の中央に置く） */}
            {character.isDeleted ? (
                <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                    削除済み
                </span>
            ) : (
                <HiOutlineArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
            )}
        </button>
    );
}

type CharacterMetaPropsType = {
    icon: IconType;
    label: string;
    value: string;
};

/**
 * 人物カードの補足の1項目（アイコンと項目名は同じ薄い色でひとまとまりにし、値を濃くして主役にする）
 */
function CharacterMeta(props: CharacterMetaPropsType) {
    const Icon = props.icon;
    return (
        <span className="flex min-w-0 items-center">
            <span className="flex shrink-0 items-center gap-0.5 text-ink-sub">
                <Icon className="size-4 shrink-0 sm:size-[18px]" aria-hidden="true" />
                {props.label}：
            </span>
            <span className="break-words text-ink">{props.value}</span>
        </span>
    );
}
