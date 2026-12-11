import { Button } from '@/components';
import { cn } from '@/utils/cn';
import { type ReactNode } from 'react';
import { HiArrowLeft, HiOutlineChevronLeft } from 'react-icons/hi2';
import { WorkDetailTabs } from './work-detail-tabs';

type PropsType = {
    workId: string;
    title: string;
    icon: string;
    bookTitle: string;
    isDeleted: boolean;
    onBack: () => void;
    onStartEdit: () => void;
    // 選択中のタブの内容
    children: ReactNode;
};

// 編集ボタンの大きさ（書籍詳細と同じ）
const EDIT_BUTTON_CLASS = "h-10 shrink-0 px-6 sm:h-12 sm:px-8";

/**
 * 作品詳細の共通レイアウト（書籍へ戻る・見出し・編集ボタン・タブと、選択中のタブの内容）
 * 編集ボタンは作品名・アイコン・メモを編集するもので、どのタブを開いていても同じため、見出しに置く
 */
export function WorkDetailLayout(props: PropsType) {

    return (
        <div className="flex flex-1 flex-col">
            {/* 書籍へ戻る（640px 未満は矢印だけにする。768px 未満は、編集ボタンも同じ行の右に置く） */}
            <div className="flex w-full items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
                <button
                    type="button"
                    onClick={props.onBack}
                    className="flex min-w-0 items-center gap-1.5 text-accent sm:text-ink-sub sm:hover:text-ink"
                    aria-label={`書籍「${props.bookTitle}」に戻る`}
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-tint sm:hidden">
                        <HiOutlineChevronLeft strokeWidth={2.5} className="size-5" />
                    </span>
                    <HiArrowLeft className="hidden size-4 shrink-0 sm:block" />
                    <span className="hidden truncate text-base sm:inline">
                        書籍：{props.bookTitle}
                    </span>
                </button>
                {/* 削除済みの作品は編集できないため、編集ボタンを出さない */}
                {!props.isDeleted && (
                    <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "md:hidden")}>
                        編集
                    </Button>
                )}
            </div>

            <div className="mx-auto flex w-full max-w-[max(48rem,60vw)] flex-1 flex-col px-4 pb-8 pt-3 sm:px-6 sm:pt-4 lg:px-8">
                {/* アイコン・作品名・編集ボタン（768px 以上は、編集ボタンを作品名の右に置く） */}
                <div className="flex items-center justify-between gap-5">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                        <span className="flex shrink-0 items-center justify-center text-3xl sm:text-5xl" aria-hidden="true">
                            {props.icon}
                        </span>
                        <h1 className="min-w-0 break-words text-xl font-bold text-ink sm:text-3xl">
                            {props.title}
                        </h1>
                        {props.isDeleted && (
                            <span className="shrink-0 rounded-full bg-line px-3 py-1 text-xs text-ink-sub sm:text-sm">
                                削除済み
                            </span>
                        )}
                    </div>
                    {!props.isDeleted && (
                        <Button variant="primary" onClick={props.onStartEdit} className={cn(EDIT_BUTTON_CLASS, "hidden md:inline-flex")}>
                            編集
                        </Button>
                    )}
                </div>

                {/* 削除済みの作品は、概要以外のタブに表示できるもの（人物等の一覧）がないため、タブを出さない */}
                {!props.isDeleted && (
                    <div className="mt-6 sm:mt-10">
                        <WorkDetailTabs workId={props.workId} />
                    </div>
                )}

                <div className="mt-6 flex flex-1 flex-col sm:mt-8">
                    {props.children}
                </div>
            </div>
        </div>
    );
}
