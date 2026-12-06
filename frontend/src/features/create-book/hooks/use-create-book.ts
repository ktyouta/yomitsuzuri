import { useIcons } from '@/app/api/get-icons';
import { tagsQueryOptions, useTags } from '@/app/api/get-tags';
import { tagKeys } from '@/app/api/query-key';
import { paths } from '@/config/paths';
import { TAG_NAME_SEPARATOR } from '@/constants/tag-name';
import { bookKeys, bookTagKeys } from '@/features/book/api/query-key';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { usePrefetchQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type KeyboardEvent } from 'react';
import { useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useCreateBookMutation, type ViolationType } from '../api/create-book';
import { TAG_NAME_MAX_LENGTH, toCreateBookRequestBody } from '../types/create-book-request-type';
import { getCreateBookDefaultValues, useCreateBookForm } from './use-create-book.form';

// 著者の行の最少数（最後の1行は削除できない）
const MIN_AUTHOR_COUNT = 1;

/**
 * 書籍登録画面の状態と操作をまとめる
 * @returns 書籍登録画面に表示する値と、操作のイベントハンドラ
 */
export function useCreateBook() {

    // 画面遷移
    const { appNavigate } = useAppNavigation();
    const queryClient = useQueryClient();
    // エラーメッセージ
    const [errMessage, setErrMessage] = useState(``);
    // 登録 API が返した入力エラーの一覧
    const [violations, setViolations] = useState<ViolationType[]>([]);
    // フォーム
    const { register, handleSubmit, control, setValue, reset, formState: { errors }, authorFieldArray, dayOptions } = useCreateBookForm();
    // タグの候補の取得を、アイコンの取得と同時に始める（アイコンの取得中は中断されて、後の useTags が取得を始められないため）
    usePrefetchQuery(tagsQueryOptions);
    // アイコンの候補
    const icons = useIcons().data.data.list;
    // これまでに使ったタグ（タグ設定ダイアログの候補）
    const candidateTagList = useTags().data.data.list;
    // アイコン選択ダイアログの開閉
    const iconDialog = useSwitch();
    // タグ設定ダイアログの開閉
    const tagDialog = useSwitch();
    // クリア確認ダイアログの開閉
    const clearDialog = useSwitch();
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
    // 登録リクエスト
    const postMutation = useCreateBookMutation({
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
            queryClient.invalidateQueries({ queryKey: bookTagKeys.lists() });
            queryClient.invalidateQueries({ queryKey: tagKeys.all });
            toast.success(data.message);
            appNavigate(paths.book.path);
        },
        onError: (message, errViolations) => {
            setErrMessage(message);
            setViolations(errViolations ?? []);
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    // 選択中のアイコンの絵文字（候補にない ID の場合は undefined）
    const selectedIconEmoji = icons.find((icon) => icon.id === selectedIconId)?.emoji;
    // 設定中のタグ名
    const selectedTags = tags.map((tag) => tag.name);
    // これまでに使ったタグ名
    const candidateTags = candidateTagList.map((tag) => tag.name);

    /**
     * 書籍を登録する（前回の登録のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const handleConfirm = handleSubmit((data) => {
        setErrMessage(``);
        setViolations([]);
        postMutation.mutate(toCreateBookRequestBody(data));
    }, () => {
        setErrMessage(``);
        setViolations([]);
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
     * 著者の行を1つ上に移動する
     * @param index 移動する行の位置
     */
    function moveAuthorUp(index: number) {
        if (index <= 0) {
            return;
        }
        authorFieldArray.move(index, index - 1);
    }

    /**
     * 著者の行を1つ下に移動する
     * @param index 移動する行の位置
     */
    function moveAuthorDown(index: number) {
        if (index >= authorFieldArray.fields.length - 1) {
            return;
        }
        authorFieldArray.move(index, index + 1);
    }

    /**
     * ドラッグで著者の行を並び替える
     * @param event ドラッグの終了イベント
     */
    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (!over || active.id === over.id) {
            return;
        }
        const oldIndex = authorFieldArray.fields.findIndex((field) => field.id === active.id);
        const newIndex = authorFieldArray.fields.findIndex((field) => field.id === over.id);
        if (oldIndex === -1 || newIndex === -1) {
            return;
        }
        authorFieldArray.move(oldIndex, newIndex);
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

    /**
     * 入力内容をクリアする（確認ダイアログで「クリア」を押したとき）
     */
    function confirmClear() {
        reset(getCreateBookDefaultValues());
        setErrMessage(``);
        setViolations([]);
        clearDialog.off();
    }

    return {
        errMessage,
        violations,
        register,
        errors,
        authors: authorFieldArray.fields,
        sensors,
        addAuthor,
        removeAuthor,
        moveAuthorUp,
        moveAuthorDown,
        handleDragEnd,
        dayOptions,
        isLoading: postMutation.isPending,
        handleConfirm,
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
        isClearDialogOpen: clearDialog.flag,
        openClearDialog: clearDialog.on,
        closeClearDialog: clearDialog.off,
        confirmClear,
    };
}
