import { Dialog } from '@/components';
import { type KeyboardEvent } from 'react';
import { type ContentCopyErrorType, type ContentCopySelectionType, type ContentCopySourceViewType } from '../hooks/use-work-content-copy-dialog';
import { WorkContentCopyContentSelect } from './work-content-copy-content-select';
import { WorkContentCopySourceSelect } from './work-content-copy-source-select';

// コピー元の作品の検索（コピー元の選択にそのまま渡す）
type SourceSearchType = {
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
};

type PropsType = {
    step: 'source' | 'content';
    sourceSearch: SourceSearchType;
    onSelectSource: (source: ContentCopySourceViewType) => void;
    selectedSource: ContentCopySourceViewType | null;
    targetTitle: string;
    selection: ContentCopySelectionType;
    canCopy: boolean;
    error: ContentCopyErrorType | null;
    isCopying: boolean;
    onChangeSelection: (kind: keyof ContentCopySelectionType, isSelected: boolean) => void;
    onBackToSource: () => void;
    onCopy: () => void;
    onClose: () => void;
};

/**
 * 別の作品からコピーするダイアログ（コピー元 → コピーする内容の順に選ぶ。状態は持たない）
 */
export function WorkContentCopyDialog(props: PropsType) {

    return (
        <Dialog
            isOpen={true}
            onClose={props.onClose}
            title="別の作品からコピー"
            size="large"
            contentClassName="sm:max-w-2xl"
        >
            {props.step === 'content' && props.selectedSource ? (
                <WorkContentCopyContentSelect
                    source={props.selectedSource}
                    targetTitle={props.targetTitle}
                    selection={props.selection}
                    canCopy={props.canCopy}
                    error={props.error}
                    isCopying={props.isCopying}
                    onChangeSelection={props.onChangeSelection}
                    onBack={props.onBackToSource}
                    onCopy={props.onCopy}
                />
            ) : (
                <WorkContentCopySourceSelect
                    {...props.sourceSearch}
                    onSelect={props.onSelectSource}
                />
            )}
        </Dialog>
    );
}
