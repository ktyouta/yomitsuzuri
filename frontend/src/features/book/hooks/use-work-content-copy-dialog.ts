import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { type CopyWorkContentViolationType, useCopyWorkContentMutation } from '../api/copy-work-content';
import { type ContentCopySourceListQueryType, useContentCopySourcesQuery } from '../api/get-content-copy-sources';
import { characterKeys, characterRelationGraphKeys, characterRelationKeys, contentCopySourceKeys, eventKeys, wordKeys } from '../api/query-key';

// キーワードの入力欄のキーボードのイベントのうち、検索の判定に使う値
type KeywordKeyDownEventType = Pick<React.KeyboardEvent, 'key'> & { nativeEvent: Pick<KeyboardEvent, 'isComposing'> };

// 画面に表示するコピー元の作品（一覧の1件分）
export type ContentCopySourceViewType = {
    id: string;
    title: string;
    icon: string;
    bookTitle: string;
};

// 一覧の取得に使う条件（キーワードとページは、検索したときに一緒に変えるため、1つの状態にする）
type SearchConditionType = {
    keyword: string;
    page: number;
};

// コピーする種類ごとの、選んでいるか
export type ContentCopySelectionType = {
    character: boolean;
    characterRelation: boolean;
    event: boolean;
    word: boolean;
};

// ダイアログの中に出すエラー（メッセージと、API が返した入力エラーの明細）
export type ContentCopyErrorType = {
    message: string;
    violations: CopyWorkContentViolationType[];
};

// ダイアログの段階（コピー元を選ぶ・コピーする内容を選ぶ）
type StepType = 'source' | 'content';

type PropsType = {
    workId: string;
    workTitle: string;
    onClose: () => void;
};

// アイコンが論理削除されているときに表示する絵文字（書籍詳細と同じ）
const DEFAULT_ICON = '📖';
const FIRST_PAGE = 1;

// コピーに成功したときのトーストを出す時間（種類ごとの件数を読めるよう、既定の3秒より長くする）
const SUCCESS_TOAST_DURATION_MS = 5000;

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

    const queryClient = useQueryClient();
    // ダイアログの段階
    const [step, setStep] = useState<StepType>('source');
    // 選んだコピー元の作品
    const [selectedSource, setSelectedSource] = useState<ContentCopySourceViewType | null>(null);
    // コピーする種類の選択
    const [selection, setSelection] = useState<ContentCopySelectionType>(INITIAL_SELECTION);
    // コピーに失敗したときのエラー（メッセージと明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<ContentCopyErrorType | null>(null);
    // キーワードの入力中の値（検索したときに条件へ反映する）
    const [keyword, setKeyword] = useState('');
    // 一覧の取得に使う条件
    const [condition, setCondition] = useState<SearchConditionType>({ keyword: '', page: FIRST_PAGE });

    // コピー元の作品一覧 API のクエリパラメータ
    const query: ContentCopySourceListQueryType = {
        keyword: condition.keyword || undefined,
        page: condition.page > FIRST_PAGE ? String(condition.page) : undefined,
    };
    // コピー元の作品一覧（検索・ページの切り替えの間は、前の一覧を返す）
    const sourcesQuery = useContentCopySourcesQuery(props.workId, query);
    // 取得した一覧（最初の取得中と、取得に失敗したときは undefined）
    const sourcesData = sourcesQuery.data?.data;

    // 画面に表示するコピー元の作品
    const sources = (sourcesData?.list ?? []).map((work): ContentCopySourceViewType => ({
        id: work.id,
        title: work.title,
        icon: work.icon ?? DEFAULT_ICON,
        bookTitle: work.bookTitle,
    }));

    // コピーのリクエスト
    const copyMutation = useCopyWorkContentMutation({
        workId: props.workId,
        onSuccess: ({ message, data }) => {
            queryClient.invalidateQueries({ queryKey: characterKeys.list(props.workId) });
            queryClient.invalidateQueries({ queryKey: characterRelationKeys.list(props.workId) });
            queryClient.invalidateQueries({ queryKey: characterRelationGraphKeys.detail(props.workId) });
            queryClient.invalidateQueries({ queryKey: eventKeys.list(props.workId) });
            queryClient.invalidateQueries({ queryKey: wordKeys.list(props.workId) });

            // すべて重複して0件でも成功になるため、選んだ種類ごとの件数を伝える（並び順は作品詳細のタブにそろえる）
            const lines = [message];
            if (selection.character) {
                lines.push(`人物：${data.characters.copied.length}件`);
            }
            if (selection.characterRelation) {
                lines.push(`関係：${data.characterRelations.copied.length}件`);
            }
            if (selection.event) {
                lines.push(`出来事：${data.events.copied.length}件`);
            }
            if (selection.word) {
                lines.push(`ワード：${data.words.copied.length}件`);
            }
            toast.success(lines.join('\n'), { autoClose: SUCCESS_TOAST_DURATION_MS, className: 'whitespace-pre-line' });
            props.onClose();
        },
        onError: (message, violations) => {
            setError({ message, violations: violations ?? [] });
            // コピー元が削除されていた場合に、一覧から選び直せるようにする（削除で最後のページがなくなると、
            // 作品が残っていても0件に見えるため、1ページ目に戻す）
            changePage(FIRST_PAGE);
            queryClient.invalidateQueries({ queryKey: contentCopySourceKeys.lists(props.workId) });
        },
    });

    /**
     * 入力中のキーワードで検索する（1ページ目に戻す）
     */
    function search() {
        setCondition({ keyword, page: FIRST_PAGE });
    }

    /**
     * キーワードの入力欄で Enter を押したら検索する（日本語変換の確定の Enter では検索しない）
     * @param event キーボードのイベント（押したキーと、日本語変換中かどうかだけを使う）
     */
    function handleKeywordKeyDown(event: KeywordKeyDownEventType) {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            search();
        }
    }

    /**
     * ページを切り替える（入力中のキーワードは反映しない）
     * @param page 表示するページ
     */
    function changePage(page: number) {
        setCondition((prev) => ({ ...prev, page }));
    }

    /**
     * 一覧を取得し直す（取得に失敗したとき）
     */
    function reload() {
        sourcesQuery.refetch();
    }

    /**
     * コピー元の作品を選び、コピーする内容の選択に進む
     * @param source 選んだ作品
     */
    function selectSource(source: ContentCopySourceViewType) {
        setSelectedSource(source);
        setStep('content');
    }

    /**
     * コピー元の選択に戻る（コピーする種類の選択は残し、前回のコピーのエラーは消す）
     */
    function backToSource() {
        setError(null);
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

    /**
     * 選んだ種類の内容をコピーする（前回のコピーのエラーは消す）
     */
    function copy() {
        if (!selectedSource) {
            return;
        }
        setError(null);
        copyMutation.mutate({
            sourceWorkId: selectedSource.id,
            isCopyCharacter: selection.character,
            isCopyCharacterRelation: selection.characterRelation,
            isCopyWord: selection.word,
            isCopyEvent: selection.event,
        });
    }

    /**
     * ダイアログを閉じる（コピーの実行中は、結果を伝えられなくなるため閉じない）
     */
    function close() {
        if (copyMutation.isPending) {
            return;
        }
        props.onClose();
    }

    return {
        step,
        sourceSearch: {
            keyword,
            searchedKeyword: condition.keyword,
            sources,
            currentPage: condition.page,
            totalPages: sourcesData?.totalPages ?? 0,
            // 失敗した後の取得し直しの間も、エラーではなく読み込み中にする
            isLoading: sourcesData === undefined && sourcesQuery.isFetching,
            isError: sourcesData === undefined && !sourcesQuery.isFetching,
            isSwitching: sourcesQuery.isPlaceholderData,
            onChangeKeyword: setKeyword,
            onKeywordKeyDown: handleKeywordKeyDown,
            onSearch: search,
            onChangePage: changePage,
            onReload: reload,
        },
        onSelectSource: selectSource,
        selectedSource,
        targetTitle: props.workTitle,
        selection,
        canCopy: Object.values(selection).some(Boolean),
        onChangeSelection: changeSelection,
        error,
        isCopying: copyMutation.isPending,
        onBackToSource: backToSource,
        onCopy: copy,
        onClose: close,
    };
}
