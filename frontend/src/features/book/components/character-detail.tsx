import { Button } from '@/components';
import { cn } from '@/utils/cn';
import { HiArrowLeft, HiOutlineBriefcase, HiOutlineCake, HiOutlineChevronLeft, HiOutlineDocumentText, HiOutlineSparkles, HiOutlineUser } from 'react-icons/hi2';
import { type CharacterRelationType } from '../api/get-character';
import { CharacterRelationRow } from './character-relation-row';
import { InfoLabel } from './info-label';
import { UpdatedDateBadge } from './updated-date-badge';

type PropsType = {
    name: string;
    workTitle: string;
    updatedAt: string;
    isDeleted: boolean;
    age: string;
    gender: string;
    occupation: string;
    characteristic: string;
    memo: string;
    relations: CharacterRelationType[];
    onBack: () => void;
    onStartEdit: () => void;
};

// 編集ボタンの大きさ（作品詳細と同じ）
const EDIT_BUTTON_CLASS = "h-10 shrink-0 px-6 sm:h-12 sm:px-8";

// 情報カードの値の文字（書籍詳細と同じ。項目名より大きくして、値を主役にする）
const INFO_VALUE_CLASS = "break-words text-[17px] text-ink sm:text-xl";
// 情報カードの枠（書籍詳細と同じ）
const CARD_CLASS = "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/**
 * 人物詳細の閲覧モード（作品へ戻る・見出し・編集ボタン・人物の情報・関係）
 */
export function CharacterDetail(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {/* 作品へ戻る（640px 未満は矢印だけにする。768px 未満は、編集ボタンも同じ行の右に置く） */}
            <div className="flex w-full items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex min-w-0 items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label={`作品「${props.workTitle}」に戻る`}
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 shrink-0 sm:block" />
                    <span className="hidden truncate text-base sm:inline">
                        作品：{props.workTitle}
                    </span>
                </button>
                {/* 削除済みの人物は編集できないため、編集ボタンを出さない */}
                {!props.isDeleted && (
                    <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "md:hidden")}>
                        編集
                    </Button>
                )}
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-8 pt-3 sm:px-6 sm:pt-4 lg:px-8">
                {/* 人物名・削除済みの札・更新日・編集ボタン（768px 以上は、編集ボタンを見出しの右に置く） */}
                <div className="flex items-center justify-between gap-5">
                    <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-3">
                            <h1 className="min-w-0 break-words text-xl font-bold text-ink sm:text-3xl">
                                {props.name}
                            </h1>
                            {props.isDeleted && (
                                <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                                    削除済み
                                </span>
                            )}
                        </div>
                        <UpdatedDateBadge updatedAt={props.updatedAt} className="mt-3 sm:mt-2" />
                    </div>
                    {!props.isDeleted && (
                        <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "hidden md:inline-flex")}>
                            編集
                        </Button>
                    )}
                </div>

                <div className="mt-10 flex flex-1 flex-col gap-[2.3rem] sm:mt-14 md:gap-[2.8rem]">
                    {/* 人物の情報（上の段は短い値、下の段は長くなりうる文章） */}
                    <div className={cn(CARD_CLASS, "p-5 sm:p-6")}>
                        {/* 年齢・性別・職業（640px 未満は縦に並べる） */}
                        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-5">
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineCake}>年齢</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.age}</dd>
                            </div>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineUser}>性別</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.gender}</dd>
                            </div>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineBriefcase}>職業</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.occupation}</dd>
                            </div>
                        </dl>
                        {/* 特徴・メモ（入力した改行を保つ） */}
                        <dl className="mt-8 flex flex-col gap-7 border-t border-line pt-6 sm:gap-14 sm:pt-5">
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineSparkles}>特徴</InfoLabel>
                                <dd className={cn("mt-2.5 whitespace-pre-wrap sm:mt-2", INFO_VALUE_CLASS)}>{props.characteristic}</dd>
                            </div>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineDocumentText}>メモ</InfoLabel>
                                <dd className={cn("mt-2.5 whitespace-pre-wrap sm:mt-2", INFO_VALUE_CLASS)}>{props.memo}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* 関係（削除済みの人物の関係は取得されず常に空のため、セクションを出さない） */}
                    {!props.isDeleted && (
                        <section>
                            <h2 className="mb-4 text-lg font-semibold text-ink">関係</h2>
                            {props.relations.length > 0 ? (
                                <ul className={cn(CARD_CLASS, "divide-y divide-line")}>
                                    {props.relations.map((relation) => (
                                        <CharacterRelationRow key={relation.id} relation={relation} />
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-base text-ink-sub sm:text-[17px]">
                                    関係はありません
                                </p>
                            )}
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}
