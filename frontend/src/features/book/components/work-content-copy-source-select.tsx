import { Button, Pagination, Spinner, Textbox } from '@/components';
import { cn } from '@/utils/cn';
import { type KeyboardEvent } from 'react';
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2';
import { type ContentCopySourceViewType } from '../hooks/use-work-content-copy-dialog';
import { WorkContentCopySourceRow } from './work-content-copy-source-row';

type PropsType = {
    keyword: string;
    searchedKeyword: string;
    sources: ContentCopySourceViewType[];
    currentPage: number;
    totalPages: number;
    isLoading: boolean;
    isError: boolean;
    isSwitching: boolean;
    onChangeKeyword: (keyword: string) => void;
    onKeywordKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
    onSearch: () => void;
    onChangePage: (page: number) => void;
    onReload: () => void;
    onSelect: (source: ContentCopySourceViewType) => void;
};

// 一覧の枠（件数や読み込み中でダイアログの大きさが変わらないよう、高さを画面の約半分に固定する。
// 高さの低い画面では、検索欄・ページ送りなど一覧以外の高さ（18rem）を引いた残りに収める）
const LIST_AREA_CLASS = "h-[min(55dvh,calc(100dvh-18rem))] overflow-y-auto rounded-lg border border-line";
// 一覧の代わりに出す表示（読み込み中・エラー・0件）の配置
const LIST_MESSAGE_CLASS = "flex h-full flex-col items-center justify-center gap-4 p-4 text-center";

/**
 * コピー元の作品の選択（検索・一覧・ページ送り。一覧だけをスクロールさせる）
 */
export function WorkContentCopySourceSelect(props: PropsType) {

    return (
        <div className="flex flex-col gap-3">
            <p className="text-base text-ink">コピー元の作品を選んでください</p>
            <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                    <HiOutlineMagnifyingGlass
                        className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-sub"
                        aria-hidden="true"
                    />
                    <Textbox
                        value={props.keyword}
                        onChange={(e) => props.onChangeKeyword(e.target.value)}
                        onKeyDown={props.onKeywordKeyDown}
                        placeholder="作品名・書籍名で検索"
                        aria-label="作品名・書籍名"
                        className="h-10 w-full rounded-md pl-[42px] pr-3.5"
                    />
                </div>
                <Button variant="primary" onClick={props.onSearch} className="h-10 shrink-0 px-5 sm:px-6">
                    検索
                </Button>
            </div>

            {/* 検索・ページの切り替えで一覧を先頭から見せるため、条件ごとに作り直してスクロール位置を戻す */}
            <div key={`${props.searchedKeyword}-${props.currentPage}`} className={LIST_AREA_CLASS}>
                {props.isLoading ? (
                    <div className={LIST_MESSAGE_CLASS}>
                        <Spinner />
                    </div>
                ) : props.isError ? (
                    <div className={LIST_MESSAGE_CLASS}>
                        <p className="text-base text-danger">コピー元の作品の取得に失敗しました</p>
                        <Button variant="secondary" onClick={props.onReload} className="h-10 px-5 sm:px-6">
                            再読み込み
                        </Button>
                    </div>
                ) : props.sources.length > 0 ? (
                    <ul className={cn("divide-y divide-line/60", props.isSwitching && "opacity-50")} aria-busy={props.isSwitching}>
                        {props.sources.map((source) => (
                            <li key={source.id}>
                                <WorkContentCopySourceRow source={source} onSelect={props.onSelect} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className={LIST_MESSAGE_CLASS}>
                        <p className="text-base text-ink-sub">
                            {props.searchedKeyword ? '条件に合う作品がありません' : 'コピー元に選べる作品がありません'}
                        </p>
                    </div>
                )}
            </div>

            {props.totalPages > 1 && (
                <Pagination
                    currentPage={props.currentPage}
                    totalPages={props.totalPages}
                    onPageChange={props.onChangePage}
                />
            )}
        </div>
    );
}
