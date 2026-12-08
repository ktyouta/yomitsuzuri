import { useBookDetailEdit } from '../hooks/use-book-detail-edit';
import { BookDetailEdit } from './book-detail-edit';

type PropsType = {
    onCancel: () => void;
    onSaveSuccess: () => void;
};

/**
 * 書籍詳細の編集モードの状態を組み立てて表示する
 */
export function BookDetailEditContainer(props: PropsType) {
    // 編集モードに表示する値と、操作のイベントハンドラ
    const edit = useBookDetailEdit({ onCancel: props.onCancel, onSaveSuccess: props.onSaveSuccess });
    return <BookDetailEdit {...edit} />;
}
