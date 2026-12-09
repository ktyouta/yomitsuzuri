import { iconsQueryOptions, useIcons } from '@/app/api/get-icons';
import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useSwitch } from '@/hooks/use-switch';
import { usePrefetchQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCreateWorkMutation, type ViolationType } from '../api/create-work';
import { useBook } from '../api/get-book';
import { bookKeys } from '../api/query-key';
import { toCreateWorkRequestBody } from '../types/create-work-request-type';
import { getCreateWorkDefaultValues, useCreateWorkForm } from './use-create-work.form';

/**
 * 作品追加画面の状態と操作をまとめる
 * @returns 作品追加画面に表示する値と、操作のイベントハンドラ
 */
export function useCreateWork() {

    const { bookId } = useParams();
    if (!bookId) {
        throw new Error('bookId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 戻る先がないときに移動する書籍詳細のパス（function 宣言の中では、上の bookId の undefined の除外が型に効かないため、ここで組み立てる）
    const bookDetailHref = paths.bookDetail.getHref(bookId);
    const queryClient = useQueryClient();
    // エラーメッセージ
    const [errMessage, setErrMessage] = useState(``);
    // 追加 API が返した入力エラーの一覧
    const [violations, setViolations] = useState<ViolationType[]>([]);
    // フォーム
    const { register, handleSubmit, control, setValue, reset, formState: { errors } } = useCreateWorkForm();
    // アイコンの取得を、書籍の取得と同時に始める（書籍の取得中は中断されて、後の useIcons が取得を始められないため）
    usePrefetchQuery(iconsQueryOptions);
    // 作品を追加する書籍（取得中は呼び出し元で中断される）
    const book = useBook(bookId).data.data;
    // アイコンの候補
    const icons = useIcons().data.data.list;
    // アイコン選択ダイアログの開閉
    const iconDialog = useSwitch();
    // クリア確認ダイアログの開閉
    const clearDialog = useSwitch();
    // 選択中のアイコン ID
    const selectedIconId = useWatch({ control, name: 'iconId' });
    // 追加リクエスト
    const postMutation = useCreateWorkMutation({
        bookId,
        onSuccess: (data) => {
            // 書籍詳細の収録作品と、書籍一覧の作品数を取り直す
            queryClient.invalidateQueries({ queryKey: bookKeys.detail(bookId) });
            queryClient.invalidateQueries({ queryKey: bookKeys.lists() });
            toast.success(data.message);
            appGoBack(bookDetailHref);
        },
        onError: (message, errViolations) => {
            setErrMessage(message);
            setViolations(errViolations ?? []);
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
    });

    // 選択中のアイコンの絵文字（候補にない ID の場合は undefined）
    const selectedIconEmoji = icons.find((icon) => icon.id === selectedIconId)?.emoji;

    /**
     * 作品を追加する（前回の追加のエラーは消す。画面の検証で止まった場合は先頭へスクロールする）
     */
    const handleConfirm = handleSubmit((data) => {
        setErrMessage(``);
        setViolations([]);
        postMutation.mutate(toCreateWorkRequestBody(data));
    }, () => {
        setErrMessage(``);
        setViolations([]);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /**
     * 前の画面（書籍詳細）に戻る
     */
    function goBack() {
        appGoBack(bookDetailHref);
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
     * 入力内容をクリアする（確認ダイアログで「クリア」を押したとき）
     */
    function confirmClear() {
        reset(getCreateWorkDefaultValues());
        setErrMessage(``);
        setViolations([]);
        clearDialog.off();
    }

    return {
        bookTitle: book.title,
        errMessage,
        violations,
        register,
        errors,
        isLoading: postMutation.isPending,
        handleConfirm,
        onBack: goBack,
        icons,
        selectedIconId,
        selectedIconEmoji,
        isIconDialogOpen: iconDialog.flag,
        openIconDialog: iconDialog.on,
        closeIconDialog: iconDialog.off,
        selectIcon,
        isClearDialogOpen: clearDialog.flag,
        openClearDialog: clearDialog.on,
        closeClearDialog: clearDialog.off,
        confirmClear,
    };
}
