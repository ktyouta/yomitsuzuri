import { Button } from '@/components';
import { cn } from '@/utils/cn';
import { HiArrowLeft, HiOutlineBookOpen, HiOutlineChevronLeft, HiOutlineDocumentText } from 'react-icons/hi2';
import { InfoLabel } from './info-label';
import { UpdatedDateBadge } from './updated-date-badge';

type PropsType = {
    text: string;
    workTitle: string;
    updatedAt: string;
    isDeleted: boolean;
    page: string;
    memo: string;
    onBack: () => void;
    onStartEdit: () => void;
};

// 編集ボタンの大きさ（人物詳細と同じ）
const EDIT_BUTTON_CLASS = "h-10 shrink-0 px-6 sm:h-12 sm:px-8";
// 情報カードの値の文字（人物詳細と同じ。項目名より大きくして、値を主役にする）
const INFO_VALUE_CLASS = "break-words text-[17px] text-ink sm:text-xl";
// 情報カードの枠（人物詳細と同じ）
const CARD_CLASS = "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/**
 * ワード詳細の閲覧モード（作品へ戻る・見出し・編集・ワードの情報）
 * 削除されていないワードは編集ボタンを置く
 */
export function WordDetail(props: PropsType) {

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
                {/* 削除済みのワードは編集できないため、編集ボタンを出さない */}
                {!props.isDeleted && (
                    <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "md:hidden")}>
                        編集
                    </Button>
                )}
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-8 pt-3 sm:px-6 sm:pt-4 lg:px-8">
                {/* ワード・更新日・編集（人物詳細と同じ並び。640px 未満は、更新日をワードの下の行に置く） */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="min-w-0">
                            <h1 className="break-words text-xl font-bold text-ink sm:text-3xl">
                                {props.text}
                            </h1>
                            <UpdatedDateBadge updatedAt={props.updatedAt} className="mt-2 hidden sm:inline-flex" />
                        </div>
                        {props.isDeleted && (
                            <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                                削除済み
                            </span>
                        )}
                    </div>
                    <div className="flex items-center sm:shrink-0">
                        <UpdatedDateBadge updatedAt={props.updatedAt} className="sm:hidden" />
                        {!props.isDeleted && (
                            <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "hidden md:inline-flex")}>
                                編集
                            </Button>
                        )}
                    </div>
                </div>
                <div className="mt-10 flex flex-1 flex-col sm:mt-14">
                    {/* ワードの情報（上の段は短い値、下の段は長くなりうる文章） */}
                    <div className={cn(CARD_CLASS, "p-5 sm:p-6")}>
                        <dl>
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineBookOpen}>ページ</InfoLabel>
                                <dd className={cn("mt-2.5 sm:mt-2", INFO_VALUE_CLASS)}>{props.page}</dd>
                            </div>
                        </dl>
                        {/* メモ（上の段がページだけで短いため、メモの段に高さをとって釣り合わせる。最小の高さは、スマホは追加画面のメモの入力欄、768px 以上は作品詳細の概要タブのメモと同じ） */}
                        <dl className="mt-8 flex min-h-[120px] flex-col border-t border-line pt-6 sm:pt-5 md:min-h-[200px]">
                            <div className="min-w-0">
                                <InfoLabel icon={HiOutlineDocumentText}>メモ</InfoLabel>
                                {/* 入力した改行を保つ */}
                                <dd className={cn("mt-2.5 whitespace-pre-wrap sm:mt-2", INFO_VALUE_CLASS)}>{props.memo}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    );
}
