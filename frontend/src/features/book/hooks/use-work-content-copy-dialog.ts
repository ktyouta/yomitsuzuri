import { useState } from 'react';
import { type ContentCopySourceViewType, useContentCopySources } from './use-content-copy-sources';

// コピーする種類ごとの、選んでいるか
export type ContentCopySelectionType = {
    character: boolean;
    characterRelation: boolean;
    event: boolean;
    word: boolean;
};

// ダイアログの段階（コピー元を選ぶ・コピーする内容を選ぶ）
type StepType = 'source' | 'content';

type PropsType = {
    workId: string;
    workTitle: string;
    onClose: () => void;
};

// 何も選んでいない状態
const INITIAL_SELECTION: ContentCopySelectionType = {
    character: false,
    characterRelation: false,
    event: false,
    word: false,
};

/**
 * 別の作品からコピーするダイアログの状態と操作をまとめる
 * @param props コピー先の作品 ID・作品名・閉じるときの処理
 * @returns ダイアログに表示する値と、操作のイベントハンドラ
 */
export function useWorkContentCopyDialog(props: PropsType) {

    // ダイアログの段階
    const [step, setStep] = useState<StepType>('source');
    // 選んだコピー元の作品
    const [selectedSource, setSelectedSource] = useState<ContentCopySourceViewType | null>(null);
    // コピーする種類の選択
    const [selection, setSelection] = useState<ContentCopySelectionType>(INITIAL_SELECTION);
    // コピー元の作品の検索（段階を戻っても検索結果を残すため、段階に関わらず保持する）
    const sourceSearch = useContentCopySources(props.workId);

    /**
     * コピー元の作品を選び、コピーする内容の選択に進む
     * @param source 選んだ作品
     */
    function selectSource(source: ContentCopySourceViewType) {
        setSelectedSource(source);
        setStep('content');
    }

    /**
     * コピー元の選択に戻る（コピーする種類の選択は残す）
     */
    function backToSource() {
        setStep('source');
    }

    /**
     * コピーする種類の選択を切り替える
     * @param kind 切り替える種類
     * @param isSelected 選ぶか
     */
    function changeSelection(kind: keyof ContentCopySelectionType, isSelected: boolean) {
        setSelection((prev) => {
            const next = { ...prev, [kind]: isSelected };
            // 人物関係は登場人物と一緒でなければコピーできないため、登場人物を外したら人物関係も外す
            return next.character ? next : { ...next, characterRelation: false };
        });
    }

    return {
        step,
        sourceSearch,
        onSelectSource: selectSource,
        selectedSource,
        targetTitle: props.workTitle,
        selection,
        canCopy: Object.values(selection).some(Boolean),
        onChangeSelection: changeSelection,
        onBackToSource: backToSource,
        onClose: props.onClose,
    };
}
