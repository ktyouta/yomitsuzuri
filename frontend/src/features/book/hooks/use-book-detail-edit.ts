import { iconsQueryOptions, useIcons } from '@/app/api/get-icons';
import { readingStatusesQueryOptions, useReadingStatuses } from '@/app/api/get-reading-statuses';
import { tagsQueryOptions, useTags } from '@/app/api/get-tags';
import { tagKeys } from '@/app/api/query-key';
import { TAG_NAME_SEPARATOR } from '@/constants/tag-name';
import { useSwitch } from '@/hooks/use-switch';
import { KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { usePrefetchQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type KeyboardEvent } from 'react';
import { useWatch, type UseFieldArrayReturn } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useBook } from '../api/get-book';
import { bookKeys, bookTagKeys } from '../api/query-key';
import { useUpdateBookMutation, type UpdateBookViolationType } from '../api/update-book';
import { TAG_NAME_MAX_LENGTH, toUpdateBookFormValues, toUpdateBookRequestBody, type UpdateBookFormType } from '../types/update-book-request-type';
import { useBookDetailEditForm } from './use-book-detail-edit.form';

// 著者の行の最少数（最後の1行は削除できない）
const MIN_AUTHOR_COUNT = 1;
// アイコンが論理削除されているときに表示する絵文字（書籍一覧と同じ）
const DEFAULT_ICON = '📖';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * 行の並び替えの操作を作る（著者・作品で同じ操作を使う）
 * @param fieldArray 並び替える行
 * @returns 1つ上・1つ下への移動と、ドラッグの終了時の処理
 */
function createRowMover<T extends 'authorNames' | 'works'>(fieldArray: UseFieldArrayReturn<UpdateBookFormType, T>) {

    /**
     * 行を1つ上に移動する
     * @param index 移動する行の位置
     */
    function moveUp(index: number) {
        if (index <= 0) {
            return;
        }
        fieldArray.move(index, index - 1);
    }

    /**
     * 行を1つ下に移動する
     * @param index 移動する行の位置
     */
    function moveDown(index: number) {
        if (index >= fieldArray.fields.length - 1) {
            return;
        }
        fieldArray.move(index, index + 1);
    }

    /**
     * ドラッグで行を並び替える
     * @param event ドラッグの終了イベント
     */
    function dragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (!over || active.id === over.id) {
            return;
        }
        const oldIndex = fieldArray.fields.findIndex((field) => field.id === active.id);
        const newIndex = fieldArray.fields.findIndex((field) => field.id === over.id);
        if (oldIndex === -1 || newIndex === -1) {
            return;
        }
        fieldArray.move(oldIndex, newIndex);
    }

    return { moveUp, moveDown, dragEnd };
}

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type UpdateBookErrorType = {
    message: string;
    violations: UpdateBookViolationType[];
};

/**
 * 書籍詳細の編集モードの状態と操作をまとめる
 * @param props キャンセル時・保存の成功時に閲覧モードへ戻す処理
 * @returns 編集モードに表示する値と、操作のイベントハンドラ
 */
export function useBookDetailEdit(props: PropsType) {

    const { bookId } = useParams();
    if (!bookId) {
        throw new Error('bookId が指定されていません');
    }

    const queryClient = useQueryClient();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<UpdateBookErrorType | null>(null);
    // 書籍詳細（閲覧モードで取得済み）
    const book = useBook(bookId).data.data;
    // フォーム
    const { register, handleSubmit, control, setValue, formState: { errors }, authorFieldArray, workFieldArray, dayOptions } = useBookDetailEditForm(toUpdateBookFormValues(book));
    // タグ・読書状況の候補の取得を、アイコンの取得と同時に始める（アイコンの取得中は中断されて、後の取得が始められないため）
    usePrefetchQuery(tagsQueryOptions);
    usePrefetchQuery(readingStatusesQueryOptions);
    usePrefetchQuery(iconsQueryOptions);
    // アイコンの候補
    const icons = useIcons().data.data.list;
    // これまでに使ったタグ（タグ設定ダイアログの候補）
    const candidateTagList = useTags().data.data.list;
    // 読書状況の候補
    const readingStatuses = useReadingStatuses().data.data.list;
    // アイコン選択ダイアログの開閉
    const iconDialog = useSwitch();
    // タグ設定ダイアログの開閉
    const tagDialog = useSwitch();
    // タグ設定ダイアログの入力欄
    const [tagInput, setTagInput] = useState(``);
    // タグ設定ダイアログの中のエラーメッセージ
    const [tagErrMessage, setTagErrMessage] = useState(``);
    // 選択中のアイコン ID・設定中のタグ
    const [selectedIconId, tags] = useWatch({ control, name: ['iconId', 'tags'] });
    // ポインター操作とキーボード操作の両方でドラッグによる並び替えをできるようにする
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );
    // 著者・作品の行の並び替え
    const authorMover = createRowMover(authorFieldArray);
    const workMover = createRowMover(workFieldArray);

    // 更新リクエスト
    const updateMutation = useUpdateBookMutation({
        bookId,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: bookKeys.detail(bookId) });
            queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
            queryClient.invalidateQueries({ queryKey: bookTagKeys.lists() });
            queryClient.invalidateQueries({ queryKey: tagKeys.all });
            toast.success(data.message);
            props.onSaveSuccess();
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    // 選択中のアイコンの絵文字（候補にない ID の場合は undefined）
    const selectedIconEmoji = icons.find((icon) => icon.id === selectedIconId)?.emoji;
    // 設定中のタグ名
    const selectedTags = tags.map((tag) => tag.name);
    // これまでに使ったタグ名
    const candidateTags = candidateTagList.map((tag) => tag.name);
    // 読書状況の選択肢
    const readingStatusOptions = readingStatuses.map((status) => ({ label: status.label, value: String(status.id) }));
    // 削除済みの作品（並び替えの対象外のため、表示だけを行う）
    const deletedWorks = book.works
        .filter((work) => work.deleteFlg)
        .map((work) => ({ id: work.id, title: work.title, icon: work.icon ?? DEFAULT_ICON }));

    /**
     * 書籍を保存する（前回の保存のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const save = handleSubmit((data) => {
        setError(null);
        updateMutation.mutate(toUpdateBookRequestBody(data, book.updatedAt));
    }, () => {
        setError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /**
     * 著者の行を末尾に追加する
     */
    function addAuthor() {
        authorFieldArray.append({ name: `` });
    }

    /**
     * 著者の行を削除する（最後の1行は削除しない）
     * @param index 削除する行の位置
     */
    function removeAuthor(index: number) {
        if (authorFieldArray.fields.length <= MIN_AUTHOR_COUNT) {
            return;
        }
        authorFieldArray.remove(index);
    }

    /**
     * アイコンを選んでダイアログを閉じる
     * @param iconId 選んだアイコンの ID
     */
    function selectIcon(iconId: number) {
        setValue('iconId', iconId);
        iconDialog.off();
    }

    /**
     * タグ設定ダイアログを閉じる（入力途中の内容とエラーは破棄する）
     */
    function closeTagDialog() {
        setTagInput(``);
        setTagErrMessage(``);
        tagDialog.off();
    }

    /**
     * 入力欄のタグを付ける（これまでに使ったタグと同じ名前なら、そのタグとして付ける）
     */
    function addTag() {
        const tagName = tagInput.trim();
        if (!tagName) {
            return;
        }
        if (selectedTags.includes(tagName)) {
            setTagInput(``);
            setTagErrMessage(``);
            return;
        }
        if (tagName.length > TAG_NAME_MAX_LENGTH) {
            setTagErrMessage(`タグは${TAG_NAME_MAX_LENGTH}文字以内で入力してください`);
            return;
        }
        if (tagName.includes(TAG_NAME_SEPARATOR)) {
            setTagErrMessage(`タグに「${TAG_NAME_SEPARATOR}」は使えません`);
            return;
        }
        const existingTag = candidateTagList.find((tag) => tag.name === tagName);
        setValue('tags', [...tags, existingTag ? { id: existingTag.id, name: existingTag.name } : { name: tagName }]);
        setTagInput(``);
        setTagErrMessage(``);
    }

    /**
     * 入力欄で Enter キーを押したらタグを付ける（日本語変換の確定の Enter では付けない）
     * @param event キー入力イベント
     */
    function keyDownTagInput(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
            return;
        }
        event.preventDefault();
        addTag();
    }

    /**
     * タグを外す
     * @param tagName 外すタグの名前
     */
    function removeTag(tagName: string) {
        setValue('tags', tags.filter((tag) => tag.name !== tagName));
        setTagErrMessage(``);
    }

    /**
     * これまでに使ったタグの付け外しを切り替える
     * @param tagName 押したタグの名前
     */
    function toggleTag(tagName: string) {
        if (selectedTags.includes(tagName)) {
            removeTag(tagName);
            return;
        }
        const candidateTag = candidateTagList.find((tag) => tag.name === tagName);
        if (!candidateTag) {
            return;
        }
        setValue('tags', [...tags, { id: candidateTag.id, name: candidateTag.name }]);
        setTagErrMessage(``);
    }

    return {
        title: book.title,
        error,
        register,
        errors,
        authors: authorFieldArray.fields,
        works: workFieldArray.fields,
        deletedWorks,
        sensors,
        addAuthor,
        removeAuthor,
        moveAuthorUp: authorMover.moveUp,
        moveAuthorDown: authorMover.moveDown,
        handleAuthorDragEnd: authorMover.dragEnd,
        moveWorkUp: workMover.moveUp,
        moveWorkDown: workMover.moveDown,
        handleWorkDragEnd: workMover.dragEnd,
        dayOptions,
        readingStatusOptions,
        isLoading: updateMutation.isPending,
        onCancel: props.onCancel,
        onSave: save,
        icons,
        selectedIconId,
        selectedIconEmoji,
        isIconDialogOpen: iconDialog.flag,
        openIconDialog: iconDialog.on,
        closeIconDialog: iconDialog.off,
        selectIcon,
        selectedTags,
        candidateTags,
        isTagDialogOpen: tagDialog.flag,
        openTagDialog: tagDialog.on,
        closeTagDialog,
        tagInput,
        changeTagInput: setTagInput,
        keyDownTagInput,
        addTag,
        toggleTag,
        removeTag,
        tagErrMessage,
    };
}
